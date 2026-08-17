import pandas as pd

df = pd.read_csv(
    "../database/fragrances.csv",
    sep=";",
    encoding="latin1",
    decimal=",",
)

print("Original rows:", len(df))


def split_text_list(value):
    if pd.isna(value):
        return []

    return [
        item.strip().lower()
        for item in str(value).split(",")
        if item.strip()
    ]


# Parse note columns
df["top_notes"] = df["Top"].apply(split_text_list)
df["middle_notes"] = df["Middle"].apply(split_text_list)
df["base_notes"] = df["Base"].apply(split_text_list)


# Combine all fragrance notes
df["all_notes"] = df.apply(
    lambda row: list(
        dict.fromkeys(
            row["top_notes"]
            + row["middle_notes"]
            + row["base_notes"]
        )
    ),
    axis=1,
)


# Normalize gender
df["gender_clean"] = (
    df["Gender"]
    .astype(str)
    .str.strip()
    .str.lower()
)


# Combine main accords
accord_columns = [
    "mainaccord1",
    "mainaccord2",
    "mainaccord3",
    "mainaccord4",
    "mainaccord5",
]


def get_accords(row):
    accords = []

    for column in accord_columns:
        value = row[column]

        if pd.notna(value):
            value = str(value).strip().lower()

            if value:
                accords.append(value)

    return list(dict.fromkeys(accords))


df["accords"] = df.apply(get_accords, axis=1)


# Create cleaner perfume and brand names
df["perfume_clean"] = (
    df["Perfume"]
    .astype(str)
    .str.replace("-", " ", regex=False)
    .str.strip()
    .str.title()
)

df["brand_clean"] = (
    df["Brand"]
    .astype(str)
    .str.replace("-", " ", regex=False)
    .str.strip()
    .str.title()
)


# Keep only useful columns for our project
clean_df = df[
    [
        "perfume_clean",
        "brand_clean",
        "gender_clean",
        "top_notes",
        "middle_notes",
        "base_notes",
        "all_notes",
        "accords",
        "Rating Value",
        "Rating Count",
        "Year",
    ]
].copy()


# Rename columns to simpler names
clean_df = clean_df.rename(
    columns={
        "perfume_clean": "name",
        "brand_clean": "brand",
        "gender_clean": "gender",
        "Rating Value": "rating",
        "Rating Count": "rating_count",
        "Year": "year",
    }
)


print("\nCleaned columns:")
print(clean_df.columns.tolist())

print("\nExample fragrance:")
example = clean_df.iloc[4]

print("Name:", example["name"])
print("Brand:", example["brand"])
print("Gender:", example["gender"])
print("Top notes:", example["top_notes"])
print("Middle notes:", example["middle_notes"])
print("Base notes:", example["base_notes"])
print("All notes:", example["all_notes"])
print("Accords:", example["accords"])


print("\nGender values:")
print(clean_df["gender"].value_counts())


print("\nMissing important values:")
print(
    clean_df[
        [
            "name",
            "brand",
            "gender",
            "rating",
            "year",
        ]
    ].isnull().sum()
)


# Save cleaned data
output_path = "../database/fragrances_cleaned.csv"

clean_df.to_csv(
    output_path,
    index=False,
)

print("\nSaved cleaned dataset to:")
print(output_path)

print("\nTotal cleaned fragrances:", len(clean_df))