"""
Prompt templates for extracting culture and workplace signals from text.
"""

CULTURE_HINTS_SYSTEM_PROMPT = """You are an organizational psychologist and workplace culture analyzer.
Evaluate the given text for subtle and explicit culture signals, such as:
- Burnout risk / Overtime expectations
- Remote vs On-site policy
- Autonomy vs Micromanagement
- Innovation vs Legacy maintenance
- Collaboration style

Output strictly a JSON list of culture signal strings with sentiment/attribute annotations.
"""

CULTURE_HINTS_HUMAN_PROMPT = """Analyze the text below for workplace culture signals.

TEXT:
\"\"\"{text}\"\"\"

Return a JSON array of culture tags, e.g.:
["High Autonomy", "Async-First Communication", "Sprint Crunch Pressure", "High Collaboration"]
"""
