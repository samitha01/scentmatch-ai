from pathlib import Path
import ast

import pandas as pd
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field


app = FastAPI()


# --------------------------------------------------
# CORS
# --------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------
# REQUEST MODEL
# --------------------------------------------------

class Filters(BaseModel):
    Gender: list[str] = Field(default_factory=list)
    Notes: list[str] = Field(default_factory=list)
    Vibe: list[str] = Field(default_factory=list)
    Occasion: list[str] = Field(default_factory=list)
    Weather: list[str] = Field(default_factory=list)
    Budget: list[str] = Field(default_factory=list)


# --------------------------------------------------
# DATASET PATH
# --------------------------------------------------

BASE_DIR = Path(__file__).resolve().parent

DATA_FILE = BASE_DIR.parent / "database" / "fragrances_cleaned.csv"


# --------------------------------------------------
# HELPER FUNCTIONS
# --------------------------------------------------

def parse_list(value):
    """
    Converts text stored in the CSV like:

    "['bergamot', 'lavender', 'cedar']"

    back into a real Python list.
    """

    if pd.isna(value):
        return []

    if isinstance(value, list):
        return value

    try:
        parsed = ast.literal_eval(str(value))

        if isinstance(parsed, list):
            return parsed

    except (ValueError, SyntaxError):
        pass

    return []


def normalize_text(value):
    return str(value).strip().lower()


def normalize_list(values):
    return {
        normalize_text(value)
        for value in values
        if str(value).strip()
    }


# --------------------------------------------------
# NOTE ALIASES
# --------------------------------------------------

NOTE_ALIASES = {
    "cedarwood": "cedar",
    "blackcurrant": "black currant",
    "oud": "agarwood (oud)",
    "mandarin": "mandarin orange",
    "tonka": "tonka bean",
    "cashmere wood": "cashmeran",
}


def normalize_note(note):
    note = normalize_text(note)

    return NOTE_ALIASES.get(note, note)


# --------------------------------------------------
# VIBE → ACCORD MAPPING
# --------------------------------------------------

VIBE_ACCORDS = {
    "fresh": {
        "fresh",
        "fresh spicy",
        "citrus",
        "aromatic",
        "green",
        "aquatic",
        "ozonic",
    },

    "sweet": {
        "sweet",
        "vanilla",
        "fruity",
        "powdery",
    },

    "clean": {
        "fresh",
        "citrus",
        "musky",
        "powdery",
        "white floral",
        "aquatic",
        "ozonic",
    },

    "strong": {
        "warm spicy",
        "amber",
        "leather",
        "oud",
        "animalic",
        "balsamic",
        "earthy",
        "smoky",
    },

    "woody": {
        "woody",
        "earthy",
        "patchouli",
        "oud",
        "leather",
    },
}


# --------------------------------------------------
# LOAD DATASET
# --------------------------------------------------

print("Loading fragrance dataset...")

fragrances_df = pd.read_csv(DATA_FILE)


# Convert saved text lists back into Python lists.

list_columns = [
    "top_notes",
    "middle_notes",
    "base_notes",
    "all_notes",
    "accords",
]

for column in list_columns:
    fragrances_df[column] = fragrances_df[column].apply(parse_list)


# Normalize gender.

fragrances_df["gender"] = (
    fragrances_df["gender"]
    .astype(str)
    .str.strip()
    .str.lower()
)


# Convert rating fields into numbers.

fragrances_df["rating"] = pd.to_numeric(
    fragrances_df["rating"],
    errors="coerce",
).fillna(0)

fragrances_df["rating_count"] = pd.to_numeric(
    fragrances_df["rating_count"],
    errors="coerce",
).fillna(0)


print(f"Loaded {len(fragrances_df)} fragrances.")


# --------------------------------------------------
# NOTES SCORE
# --------------------------------------------------

def calculate_notes_score(selected_notes, fragrance):
    """
    Notes score contains two ideas:

    1. Coverage
       How many of the notes selected by the user
       actually exist in the fragrance?

    2. Concentration
       How strongly are those selected notes represented
       compared with the fragrance's overall note list?

    This prevents every fragrance containing the selected
    notes from automatically receiving 100%.
    """

    if not selected_notes:
        return None

    selected = {
        normalize_note(note)
        for note in selected_notes
    }

    fragrance_notes = {
        normalize_note(note)
        for note in fragrance["all_notes"]
    }

    matches = selected.intersection(fragrance_notes)

    if not matches:
        return 0


    # ----------------------------------------------
    # COVERAGE
    # ----------------------------------------------
    #
    # Example:
    #
    # User selected:
    # bergamot, lavender
    #
    # Fragrance contains both:
    #
    # coverage = 2 / 2 = 1.0
    #

    coverage = len(matches) / len(selected)


    # ----------------------------------------------
    # CONCENTRATION
    # ----------------------------------------------
    #
    # A fragrance with 2 matching notes among
    # 6 total notes gets a slightly stronger
    # score than one with 2 matching notes among
    # 20 total notes.
    #
    # We cap the denominator at 12 so fragrances
    # with long note lists are not punished too much.
    #

    fragrance_note_count = max(
        min(len(fragrance_notes), 12),
        1,
    )

    concentration = min(
        len(matches) / fragrance_note_count,
        1,
    )


    # ----------------------------------------------
    # NOTE POSITION BONUS
    # ----------------------------------------------
    #
    # Top notes get slightly more weight because
    # they are immediately noticeable.
    #
    # Middle and base still contribute strongly.
    #

    top_notes = {
        normalize_note(note)
        for note in fragrance["top_notes"]
    }

    middle_notes = {
        normalize_note(note)
        for note in fragrance["middle_notes"]
    }

    base_notes = {
        normalize_note(note)
        for note in fragrance["base_notes"]
    }

    position_scores = []

    for note in matches:

        if note in top_notes:
            position_scores.append(1.0)

        elif note in middle_notes:
            position_scores.append(0.90)

        elif note in base_notes:
            position_scores.append(0.85)

        else:
            position_scores.append(0.80)


    position_score = (
        sum(position_scores) / len(position_scores)
        if position_scores
        else 0
    )


    # ----------------------------------------------
    # FINAL NOTES SCORE
    # ----------------------------------------------

    final_notes_score = (
        coverage * 0.75
        + position_score * 0.15
        + concentration * 0.10
    )

    return min(final_notes_score, 1)


# --------------------------------------------------
# VIBE SCORE
# --------------------------------------------------

def calculate_vibe_score(selected_vibes, fragrance_accords):
    """
    Vibe is inferred from the real main accords.

    Example:

    Fresh can match accords such as:
    citrus
    aromatic
    aquatic
    green
    fresh spicy
    """

    if not selected_vibes:
        return None

    fragrance_accords = normalize_list(fragrance_accords)

    if not fragrance_accords:
        return 0

    vibe_scores = []


    for vibe in selected_vibes:

        vibe_name = normalize_text(vibe)

        expected_accords = VIBE_ACCORDS.get(
            vibe_name,
            set(),
        )

        if not expected_accords:
            vibe_scores.append(0)
            continue


        matching_accords = fragrance_accords.intersection(
            expected_accords
        )


        if not matching_accords:
            vibe_scores.append(0)
            continue


        # User's vibe successfully matches.

        vibe_coverage = 1.0


        # Now measure how much of this fragrance's
        # overall accord profile supports that vibe.

        accord_strength = (
            len(matching_accords)
            / len(fragrance_accords)
        )


        vibe_score = (
            vibe_coverage * 0.80
            + accord_strength * 0.20
        )

        vibe_scores.append(vibe_score)


    if not vibe_scores:
        return 0


    return sum(vibe_scores) / len(vibe_scores)


# --------------------------------------------------
# FINAL RECOMMENDATION SCORE
# --------------------------------------------------

def calculate_score(filters, fragrance):
    components = []


    # --------------------------------------------------
    # NOTES
    # --------------------------------------------------

    notes_score = calculate_notes_score(
        filters.Notes,
        fragrance,
    )

    if notes_score is not None:
        components.append(
            {
                "score": notes_score,
                "weight": 0.70,
            }
        )


    # --------------------------------------------------
    # VIBE
    # --------------------------------------------------

    vibe_score = calculate_vibe_score(
        filters.Vibe,
        fragrance["accords"],
    )

    if vibe_score is not None:
        components.append(
            {
                "score": vibe_score,
                "weight": 0.30,
            }
        )


    # --------------------------------------------------
    # NO NOTES OR VIBE
    # --------------------------------------------------

    if not components:
        return 100


    # Re-normalize weights if the user only selected
    # one of Notes / Vibe.

    total_weight = sum(
        component["weight"]
        for component in components
    )


    final_score = sum(
        component["score"] * component["weight"]
        for component in components
    ) / total_weight


    # Convert from 0-1 to percentage.

    percentage = round(final_score * 100)


    # Reserve 100% for future extremely high-confidence
    # recommendation models.
    #
    # Our current rule-based baseline maxes at 98%.

    return min(percentage, 98)


# --------------------------------------------------
# RECOMMEND ENDPOINT
# --------------------------------------------------

@app.post("/recommend")
def recommend(filters: Filters):

    results = []


    # --------------------------------------------------
    # GENDER
    # --------------------------------------------------

    selected_genders = normalize_list(
        filters.Gender
    )


    # --------------------------------------------------
    # LOOP THROUGH REAL DATASET
    # --------------------------------------------------

    for _, fragrance in fragrances_df.iterrows():

        fragrance_gender = normalize_text(
            fragrance["gender"]
        )


        # --------------------------------------------------
        # GENDER HARD FILTER
        # --------------------------------------------------

        if (
            selected_genders
            and fragrance_gender not in selected_genders
        ):
            continue


        # --------------------------------------------------
        # CALCULATE MATCH SCORE
        # --------------------------------------------------

        score = calculate_score(
            filters,
            fragrance,
        )


        # If Notes or Vibe were selected, don't return
        # completely unrelated fragrances.

        if (
            (filters.Notes or filters.Vibe)
            and score == 0
        ):
            continue


        # --------------------------------------------------
        # RESULT
        # --------------------------------------------------

        results.append(
            {
                "name": fragrance["name"],

                "brand": fragrance["brand"],

                "gender": fragrance["gender"],

                "match": score,

                "notes": fragrance["all_notes"][:10],

                "accords": fragrance["accords"],

                "rating": round(
                    float(fragrance["rating"]),
                    2,
                ),

                "rating_count": int(
                    fragrance["rating_count"]
                ),
            }
        )


    # --------------------------------------------------
    # SORTING
    # --------------------------------------------------
    #
    # PRIMARY:
    # recommendation accuracy
    #
    # SECONDARY:
    # number of ratings
    #
    # The popularity does NOT change the match score.
    # It only breaks ties.
    #

    results.sort(
        key=lambda item: (
            item["match"],
            item["rating_count"],
        ),
        reverse=True,
    )


    # --------------------------------------------------
    # RESULT LIMIT
    # --------------------------------------------------

    results = results[:50]


    # --------------------------------------------------
    # TEMPORARY TAGS FIELD
    # --------------------------------------------------
    #
    # FragranceCard currently expects "tags".
    #
    # Later we'll update the card to use proper
    # notes + accords + brand separately.
    #

    for result in results:

        result["tags"] = (
            result["notes"][:5]
            + result["accords"][:2]
        )


    return {
        "count": len(results),
        "results": results,
    }