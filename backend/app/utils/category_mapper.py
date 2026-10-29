"""Category mapping utility for translating Arushi's extraction categories to RADIX codes."""

ARUSHI_TO_RADIX: dict[str, list[str]] = {
    "frontend": ["SWE"],
    "backend": ["SWE", "COD"],
    "cloud_devops": ["CLOUD"],
    "database": ["SQL"],
    "ml_ai": ["AI"],
    "data_engineering": ["SQL", "COD"],
    "system_design": ["SYSD"],
    "security": ["SWE"],
    "testing_qa": ["SWE"],
    "algorithms": ["DSA"],
    "leadership": ["COMM"],
    "product_thinking": ["APTI"],
}

VALID_RADIX_CODES: set[str] = {
    "COD",
    "DSA",
    "OOD",
    "APTI",
    "COMM",
    "AI",
    "CLOUD",
    "SQL",
    "SWE",
    "SYSD",
    "NETW",
    "OS",
}


def translate_skill_to_radix(skill: dict) -> list[dict]:
    """Translates a single skill dictionary to one or more RADIX-categorized skill dictionaries.

    Args:
        skill: A dictionary representing a skill, containing at minimum "name",
            "category", "confidence", and "level" keys.

    Returns:
        A list of new skill dictionaries with "category" mapped to RADIX codes.
        If category is unmapped, returns a single dictionary with category set to "SWE".
    """
    category = skill.get("category", "")
    mapped_codes = ARUSHI_TO_RADIX.get(category)

    if not mapped_codes:
        fallback_skill = dict(skill)
        fallback_skill["category"] = "SWE"
        return [fallback_skill]

    results: list[dict] = []
    for code in mapped_codes:
        new_skill = dict(skill)
        new_skill["category"] = code
        results.append(new_skill)

    return results


def translate_skills_list(skills: list[dict]) -> list[dict]:
    """Translates and flattens a list of skill dictionaries to RADIX category codes.

    Args:
        skills: A list of skill dictionaries extracted from resumes or job descriptions.

    Returns:
        A flattened list of skill dictionaries with their categories mapped to RADIX codes.
    """
    translated: list[dict] = []
    for skill in skills:
        translated.extend(translate_skill_to_radix(skill))
    return translated


def aggregate_radix_levels(skills: list[dict]) -> dict[str, float]:
    """Aggregates and averages skill levels for all 12 RADIX categories.

    Args:
        skills: A list of skill dictionaries that have been translated to RADIX categories.

    Returns:
        A dictionary mapping each of the 12 RADIX codes to its average skill level.
        Categories with no skills default to 0.0, and None levels default to 5.0.
    """
    category_totals: dict[str, float] = {code: 0.0 for code in VALID_RADIX_CODES}
    category_counts: dict[str, int] = {code: 0 for code in VALID_RADIX_CODES}

    for skill in skills:
        code = skill.get("category")
        if code in VALID_RADIX_CODES:
            level = skill.get("level")
            resolved_level = 5.0 if level is None else float(level)
            category_totals[code] += resolved_level
            category_counts[code] += 1

    averages: dict[str, float] = {}
    for code in sorted(VALID_RADIX_CODES):
        count = category_counts[code]
        if count > 0:
            averages[code] = category_totals[code] / count
        else:
            averages[code] = 0.0

    return averages


if __name__ == "__main__":
    example_skills = [
        {"name": "Python", "category": "backend", "confidence": 0.95, "level": 8},
        {"name": "PostgreSQL", "category": "database", "confidence": 0.9, "level": None},
    ]

    print("--- translate_skill_to_radix ---")
    for s in example_skills:
        print(s["name"], "->", translate_skill_to_radix(s))

    print("\n--- translate_skills_list ---")
    flat_skills = translate_skills_list(example_skills)
    print(flat_skills)

    print("\n--- aggregate_radix_levels ---")
    aggregated = aggregate_radix_levels(flat_skills)
    print(aggregated)
