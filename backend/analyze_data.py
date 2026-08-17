import pandas as pd
import ast
from collections import Counter

df = pd.read_csv("../database/fragrances_cleaned.csv")

print("Total fragrances:", len(df))


def parse_list(value):
    if pd.isna(value):
        return []

    try:
        return ast.literal_eval(value)
    except (ValueError, SyntaxError):
        return []


df["all_notes"] = df["all_notes"].apply(parse_list)
df["accords"] = df["accords"].apply(parse_list)


# -------------------------
# GENDER COUNTS
# -------------------------

print("\nGender counts:")
print(df["gender"].value_counts())


# -------------------------
# MOST COMMON NOTES
# -------------------------

all_notes = []

for notes in df["all_notes"]:
    all_notes.extend(notes)

note_counts = Counter(all_notes)

print("\nTop 50 most common notes:")

for note, count in note_counts.most_common(50):
    print(f"{note}: {count}")


# -------------------------
# MOST COMMON ACCORDS
# -------------------------

all_accords = []

for accords in df["accords"]:
    all_accords.extend(accords)

accord_counts = Counter(all_accords)

print("\nTop 30 most common accords:")

for accord, count in accord_counts.most_common(30):
    print(f"{accord}: {count}")