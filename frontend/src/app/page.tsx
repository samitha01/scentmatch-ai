"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

type FilterKey =
  | "Gender"
  | "Notes"
  | "Vibe"
  | "Occasion"
  | "Weather"
  | "Budget";

type NoteGroup = {
  category: string;
  notes: string[];
};

const OPTIONS: Record<Exclude<FilterKey, "Notes">, string[]> = {
  Gender: ["Men", "Women", "Unisex"],
  Vibe: ["Fresh", "Sweet", "Clean", "Strong", "Woody"],
  Occasion: ["Daily", "Office", "Date", "Party"],
  Weather: ["Hot", "Cold", "Rainy", "Humid"],
  Budget: ["Low", "Medium", "High"],
};

const NOTE_GROUPS: NoteGroup[] = [
  {
    category: "Floral",
    notes: [
      "Rose",
      "Jasmine",
      "Lavender",
      "Iris",
      "Violet",
      "Tuberose",
      "Gardenia",
      "Geranium",
      "Magnolia",
      "Peony",
      "Lily",
      "Lily-of-the-Valley",
      "Orange Blossom",
      "Neroli",
      "Ylang-Ylang",
      "Orchid",
      "Freesia",
      "Honeysuckle",
      "Osmanthus",
      "Heliotrope",
      "Carnation",
      "Hyacinth",
      "Lotus",
      "Chamomile",
      "Daffodil",
    ],
  },
  {
    category: "Citrus",
    notes: [
      "Bergamot",
      "Lemon",
      "Lime",
      "Mandarin",
      "Tangerine",
      "Orange",
      "Blood Orange",
      "Grapefruit",
      "Yuzu",
      "Citron",
      "Petitgrain",
      "Lemon Verbena",
      "Kumquat",
      "Pomelo",
    ],
  },
  {
    category: "Woody",
    notes: [
      "Cedarwood",
      "Sandalwood",
      "Oud",
      "Vetiver",
      "Patchouli",
      "Guaiac Wood",
      "Rosewood",
      "Cypress",
      "Pine",
      "Fir",
      "Birch",
      "Oak",
      "Teak Wood",
      "Ebony",
      "Cashmere Wood",
      "Driftwood",
      "Hinoki",
      "Agarwood",
    ],
  },
  {
    category: "Sweet & Gourmand",
    notes: [
      "Vanilla",
      "Vanilla Orchid",
      "Vanilla Absolute",
      "Tonka Bean",
      "Caramel",
      "Chocolate",
      "Cocoa",
      "Honey",
      "Coffee",
      "Praline",
      "Almond",
      "Hazelnut",
      "Coconut",
      "Marshmallow",
      "Sugar",
      "Brown Sugar",
      "Maple",
      "Toffee",
      "Milk",
      "Cream",
      "Custard",
      "Cake",
      "Biscuit",
      "Cotton Candy",
      "Licorice",
    ],
  },
  {
    category: "Fruity",
    notes: [
      "Apple",
      "Green Apple",
      "Pear",
      "Peach",
      "Apricot",
      "Plum",
      "Cherry",
      "Black Cherry",
      "Pineapple",
      "Mango",
      "Passionfruit",
      "Fig",
      "Raspberry",
      "Strawberry",
      "Blackberry",
      "Blueberry",
      "Blackcurrant",
      "Pomegranate",
      "Melon",
      "Watermelon",
      "Grape",
      "Lychee",
      "Guava",
      "Papaya",
      "Banana",
    ],
  },
  {
    category: "Spicy",
    notes: [
      "Cinnamon",
      "Cardamom",
      "Black Pepper",
      "Pink Pepper",
      "White Pepper",
      "Clove",
      "Nutmeg",
      "Ginger",
      "Saffron",
      "Star Anise",
      "Coriander",
      "Cumin",
      "Paprika",
      "Allspice",
      "Turmeric",
    ],
  },
  {
    category: "Green & Herbal",
    notes: [
      "Mint",
      "Peppermint",
      "Basil",
      "Sage",
      "Clary Sage",
      "Rosemary",
      "Thyme",
      "Tarragon",
      "Green Tea",
      "Matcha",
      "Black Tea",
      "Tea",
      "Grass",
      "Green Leaves",
      "Tomato Leaf",
      "Fig Leaf",
      "Violet Leaf",
      "Bamboo",
      "Fern",
      "Artemisia",
      "Juniper",
      "Juniper Berries",
    ],
  },
  {
    category: "Leather & Tobacco",
    notes: [
      "Leather",
      "Suede",
      "Black Leather",
      "Russian Leather",
      "Tobacco",
      "Tobacco Leaf",
      "Tobacco Blossom",
      "Birch Tar",
      "Cigar",
      "Pipe Tobacco",
    ],
  },
  {
    category: "Amber & Resinous",
    notes: [
      "Amber",
      "Amberwood",
      "Benzoin",
      "Labdanum",
      "Frankincense",
      "Myrrh",
      "Incense",
      "Opoponax",
      "Elemi",
      "Copal",
      "Styrax",
      "Peru Balsam",
      "Tolu Balsam",
    ],
  },
  {
    category: "Aquatic & Marine",
    notes: [
      "Marine Notes",
      "Sea Salt",
      "Sea Water",
      "Water Notes",
      "Ozonic Notes",
      "Rain",
      "Calone",
      "Mineral Water",
      "Ocean Breeze",
    ],
  },
  {
    category: "Musky",
    notes: [
      "Musk",
      "White Musk",
      "Clean Musk",
      "Ambrette",
      "Animalic Musk",
      "Civet Accord",
      "Castoreum Accord",
    ],
  },
  {
    category: "Powdery",
    notes: [
      "Powdery Notes",
      "Orris",
      "Iris Butter",
      "Rice Powder",
      "Talc",
      "Cosmetic Powder",
    ],
  },
  {
    category: "Earthy & Mossy",
    notes: [
      "Oakmoss",
      "Moss",
      "Forest Floor",
      "Soil",
      "Earthy Notes",
      "Mushroom",
      "Truffle",
      "Wet Earth",
    ],
  },
  {
    category: "Smoky",
    notes: [
      "Smoke",
      "Burnt Wood",
      "Charcoal",
      "Ash",
      "Firewood",
      "Smoked Woods",
    ],
  },
  {
    category: "Beverage",
    notes: [
      "Rum",
      "Whiskey",
      "Bourbon",
      "Cognac",
      "Gin",
      "Champagne",
      "Wine Accord",
      "Vodka",
      "Absinthe",
      "Beer",
      "Cola",
    ],
  },
  {
    category: "Fresh & Aromatic",
    notes: [
      "Lavender",
      "Eucalyptus",
      "Camphor",
      "Anise",
      "Fennel",
      "Aromatic Herbs",
      "Fresh Air",
      "Cool Spices",
    ],
  },
  {
    category: "Mineral & Modern",
    notes: [
      "Metallic Notes",
      "Mineral Notes",
      "Concrete",
      "Ink",
      "Paper",
      "Vinyl",
      "Aldehydes",
      "Plastic Accord",
      "Rubber",
      "Stone",
    ],
  },
];

const FILTER_CONTENT: Record<
  FilterKey,
  {
    description: string;
    image: string;
  }
> = {
  Gender: {
    description: "Choose fragrance type",
    image:
      "https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=1200&q=80",
  },
  Notes: {
    description: "Search by notes you love",
    image:
      "https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=1200&q=80",
  },
  Vibe: {
    description: "Pick the scent character",
    image:
      "https://images.unsplash.com/photo-1615634260167-c8cdede054de?auto=format&fit=crop&w=1200&q=80",
  },
  Occasion: {
    description: "Where will you wear it?",
    image:
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1200&q=80",
  },
  Weather: {
    description: "Match the environment",
    image:
      "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=1200&q=80",
  },
  Budget: {
    description: "Choose your price range",
    image:
      "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=1200&q=85",
  },
};

export default function Home() {
  const router = useRouter();

  const [openModal, setOpenModal] = useState<FilterKey | null>(null);
  const [noteSearch, setNoteSearch] = useState("");

  const [selected, setSelected] = useState<Record<FilterKey, string[]>>({
    Gender: [],
    Notes: [],
    Vibe: [],
    Occasion: [],
    Weather: [],
    Budget: [],
  });

  const toggleOption = (category: FilterKey, option: string) => {
    setSelected((prev) => {
      const exists = prev[category].includes(option);

      return {
        ...prev,
        [category]: exists
          ? prev[category].filter((item) => item !== option)
          : [...prev[category], option],
      };
    });
  };

  const filteredNoteGroups = useMemo(() => {
    const search = noteSearch.trim().toLowerCase();

    if (!search) return NOTE_GROUPS;

    return NOTE_GROUPS.map((group) => ({
      ...group,
      notes: group.notes.filter((note) => note.toLowerCase().includes(search)),
    })).filter((group) => group.notes.length > 0);
  }, [noteSearch]);

  const findFragrance = () => {
    router.push(
      "/results?data=" + encodeURIComponent(JSON.stringify(selected)),
    );
  };

  const closeModal = () => {
    setOpenModal(null);
    setNoteSearch("");
  };

  return (
    <main className="min-h-screen bg-[#0d0c0b] text-[#f5f1e8]">
      <div className="mx-auto max-w-6xl px-6 pb-16 pt-8 sm:px-10 lg:px-12">
        <header className="flex items-center justify-between border-b border-white/10 pb-6">
          <p className="text-sm font-semibold tracking-[0.18em]">SCENTMATCH</p>

          <p className="hidden text-xs tracking-[0.16em] text-[#9f998f] sm:block">
            PERSONAL FRAGRANCE DISCOVERY
          </p>
        </header>

        {/* COMPACT HERO */}
        <section className="grid gap-8 py-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="mb-4 text-xs font-medium uppercase tracking-[0.28em] text-[#c5a46d]">
              ScentMatch AI
            </p>

            <h1 className="max-w-2xl text-4xl font-medium leading-tight tracking-[-0.03em] sm:text-5xl lg:text-6xl">
              Find fragrances that match your taste.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-7 text-[#aaa49a]">
              Choose gender, notes, vibe, occasion, weather and budget to get
              fragrance recommendations tailored to your preferences.
            </p>
          </div>

          <div className="relative h-[260px] overflow-hidden rounded-sm border border-white/10 sm:h-[300px]">
            <img
              src="https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=1400&q=85"
              alt="Luxury fragrance bottles"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/10" />
            <div className="absolute bottom-5 left-5">
              <p className="text-[11px] uppercase tracking-[0.18em] text-white/60">
                Personal fragrance discovery
              </p>
              <p className="mt-1 text-lg font-medium text-white">
                Refine your scent profile.
              </p>
            </div>
          </div>
        </section>

        {/* FILTERS */}
        <section className="border-t border-white/10 pt-8">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-[#817b72]">
                Preferences
              </p>
              <h2 className="mt-2 text-2xl font-medium tracking-tight sm:text-3xl">
                Start your fragrance search.
              </h2>
            </div>

            <p className="max-w-sm text-sm leading-6 text-[#817b72]">
              Select one or many options. Leave anything blank if you want wider
              recommendations.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {(
              [
                "Gender",
                "Notes",
                "Vibe",
                "Occasion",
                "Weather",
                "Budget",
              ] as FilterKey[]
            ).map((key) => {
              const values = selected[key];
              const hasSelection = values.length > 0;
              const visibleValues = values.slice(0, 3);
              const additionalCount = values.length - visibleValues.length;

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setOpenModal(key)}
                  className="group relative h-[200px] overflow-hidden rounded-sm border border-white/10 text-left transition duration-300 hover:border-[#c5a46d]/60"
                >
                  <img
                    src={FILTER_CONTENT[key].image}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/60 transition duration-300 group-hover:bg-black/50" />

                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/65 to-transparent px-5 pb-5 pt-12">
                    <div className="flex items-end justify-between gap-4">
                      <div>
                        <p className="text-xs uppercase tracking-[0.22em] text-[#c5a46d]">
                          {key}
                        </p>

                        {!hasSelection ? (
                          <p className="mt-2 text-sm leading-6 text-white/80">
                            {FILTER_CONTENT[key].description}
                          </p>
                        ) : (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {visibleValues.map((value) => (
                              <span
                                key={value}
                                className="border border-white/25 bg-black/25 px-3 py-1 text-xs text-white"
                              >
                                {value}
                              </span>
                            ))}

                            {additionalCount > 0 && (
                              <span className="border border-[#c5a46d]/50 bg-[#c5a46d]/10 px-3 py-1 text-xs text-[#d7bb8c]">
                                +{additionalCount} more
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      <span className="mb-1 text-xl font-light text-white/70 transition group-hover:translate-x-1">
                        →
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={findFragrance}
              className="min-w-[240px] border border-[#c5a46d] bg-[#c5a46d] px-8 py-4 text-sm font-semibold uppercase tracking-[0.13em] text-[#11100e] transition hover:bg-transparent hover:text-[#e0c18e]"
            >
              Find My Fragrance
            </button>
          </div>
        </section>
      </div>

      {/* MODAL */}
      {openModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-5 py-8 backdrop-blur-sm"
          onClick={closeModal}
        >
          <div
            className={`w-full border border-white/10 bg-[#151311] shadow-2xl ${
              openModal === "Notes"
                ? "max-h-[88vh] max-w-4xl overflow-hidden"
                : "max-w-lg"
            }`}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-6 border-b border-white/10 p-7 sm:p-9">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-[#c5a46d]">
                  Preference
                </p>

                <h2 className="mt-2 text-3xl font-medium">
                  {openModal === "Notes"
                    ? "Select fragrance notes"
                    : `Select ${openModal.toLowerCase()}`}
                </h2>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-[#918b82]">
                  {openModal === "Notes"
                    ? "Search or browse note families and choose any notes you enjoy."
                    : openModal === "Gender"
                      ? "Choose one or more fragrance categories."
                      : openModal === "Budget"
                        ? "Select the price range that works for you."
                        : "Choose one or more options that best match you."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="flex h-9 w-9 shrink-0 items-center justify-center border border-white/10 text-lg text-[#aaa49a] transition hover:border-white/30 hover:text-white"
              >
                ×
              </button>
            </div>

            {openModal === "Notes" ? (
              <>
                <div className="border-b border-white/10 px-7 py-6 sm:px-9">
                  <div className="relative">
                    <input
                      type="text"
                      value={noteSearch}
                      onChange={(event) => setNoteSearch(event.target.value)}
                      placeholder="Search notes, for example vanilla, leather, rose..."
                      className="w-full border border-white/10 bg-[#0f0e0d] px-4 py-4 pr-12 text-sm text-white outline-none transition placeholder:text-[#69645e] focus:border-[#c5a46d]/70"
                    />

                    {noteSearch && (
                      <button
                        type="button"
                        onClick={() => setNoteSearch("")}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-[#777168] hover:text-white"
                      >
                        Clear
                      </button>
                    )}
                  </div>

                  {selected.Notes.length > 0 && (
                    <div className="mt-5">
                      <p className="mb-3 text-xs uppercase tracking-[0.18em] text-[#7f796f]">
                        Selected notes
                      </p>

                      <div className="flex flex-wrap gap-2">
                        {selected.Notes.map((note) => (
                          <button
                            key={note}
                            type="button"
                            onClick={() => toggleOption("Notes", note)}
                            className="border border-[#c5a46d]/50 bg-[#c5a46d]/10 px-3 py-2 text-xs text-[#d8bd90] transition hover:bg-[#c5a46d]/20"
                          >
                            {note} ×
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="max-h-[48vh] overflow-y-auto px-7 py-7 sm:px-9">
                  {filteredNoteGroups.length === 0 ? (
                    <div className="py-12 text-center">
                      <p className="text-base text-[#c9c3ba]">
                        No notes found.
                      </p>
                      <p className="mt-2 text-sm text-[#777168]">
                        Try another search.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-9">
                      {filteredNoteGroups.map((group) => (
                        <div key={group.category}>
                          <div className="mb-4 flex items-center gap-4">
                            <h3 className="text-sm font-medium uppercase tracking-[0.18em] text-[#c5a46d]">
                              {group.category}
                            </h3>
                            <div className="h-px flex-1 bg-white/10" />
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {group.notes.map((note) => {
                              const isActive = selected.Notes.includes(note);

                              return (
                                <button
                                  key={note}
                                  type="button"
                                  onClick={() => toggleOption("Notes", note)}
                                  className={`border px-3 py-2 text-sm transition ${
                                    isActive
                                      ? "border-[#c5a46d] bg-[#c5a46d] text-[#11100e]"
                                      : "border-white/10 bg-white/[0.02] text-[#c8c2ba] hover:border-white/25 hover:bg-white/[0.05]"
                                  }`}
                                >
                                  {note}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-white/10 px-7 py-5 sm:px-9">
                  <p className="text-xs text-[#777168]">
                    {selected.Notes.length === 0
                      ? "No notes selected"
                      : `${selected.Notes.length} note${
                          selected.Notes.length === 1 ? "" : "s"
                        } selected`}
                  </p>

                  <button
                    type="button"
                    onClick={closeModal}
                    className="bg-[#eee9df] px-7 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#11100e] transition hover:bg-white"
                  >
                    Apply Selection
                  </button>
                </div>
              </>
            ) : (
              <div className="p-7 sm:p-9">
                <div className="grid grid-cols-2 gap-3">
                  {OPTIONS[openModal].map((option) => {
                    const isActive = selected[openModal].includes(option);

                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => toggleOption(openModal, option)}
                        className={`border px-4 py-4 text-sm transition ${
                          isActive
                            ? "border-[#c5a46d] bg-[#c5a46d] text-[#11100e]"
                            : "border-white/10 bg-white/[0.02] text-[#d3cec6] hover:border-white/25 hover:bg-white/[0.05]"
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={closeModal}
                  className="mt-8 w-full bg-[#eee9df] py-4 text-sm font-semibold uppercase tracking-[0.12em] text-[#11100e] transition hover:bg-white"
                >
                  Apply Selection
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
