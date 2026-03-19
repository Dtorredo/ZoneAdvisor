# Zone Advisor: Nairobi Construction Compliance Expert System

Zone Advisor is a rule-based expert system designed to automate the preliminary assessment of construction proposals within Nairobi County. It evaluates project parameters against the Nairobi City Development Ordinances and the National Building Code (2024) to provide instant feedback on zoning, safety, and infrastructure compliance.

## Project Overview

The system allows developers, architects, and urban planners to input specific project details—such as Land Reference (LR) numbers, plot size, proposed building height, and occupancy type—and receive a detailed compliance report. By digitizing complex regulatory text into an executable knowledge base, Zone Advisor reduces the ambiguity often associated with manual code interpretation.

## Key Features

- **Automated Zoning Validation**: Maps project locations to Nairobi's 20 zones to determine permissible plot ratios, site coverage, and building heights.
- **Safety Compliance Engine**: Checks for fire safety requirements, structural considerations, and health-related building elements.
- **Infrastructure Assessment**: Verifies project feasibility based on existing utility capacities (sewer, water, and road access).
- **Evidence-Based Reporting**: Every compliance status (PASS/FAIL/ADVISORY) is linked to a specific legal reference from the official Kenyan building codes.

## Technical Architecture

### Core Engine
The system utilizes a custom Inference Engine developed in TypeScript. It employs a forward-chaining logic model that evaluates facts stored in the application's Working Memory against a prioritized Knowledge Base.

- **Inference Engine**: Located in `frontend/src/engine/InferenceEngine.ts`, it handles condition evaluation and action execution.
- **Working Memory**: Manages the state of the current assessment during the user session.
- **Explanation Module**: Translates engine results into human-readable reports with legal citations.

### Knowledge Base
The rules are externalized in JSON format within `frontend/src/knowledge/`, allowing for updates to regulatory standards without modifying the core engine logic.
- `zoning_rules.json`: Land use and density regulations.
- `safety_rules.json`: Life safety and structural requirements.
- `infrastructure_rules.json`: Utility and access standards.
- `risk_rules.json`: Environmental and site-specific risk factors.

### Frontend
- **Framework**: React 19 with TypeScript.
- **Styling**: Tailwind CSS for a modern, responsive interface.
- **Build Tool**: Vite for optimized development and production builds.

## Project Structure

- `frontend/`: Contains the React application and the expert system logic.
- `document_resources/`: Original PDF documentation and regulatory source files.
- `NAIROBI_ZONES.md`: A reference guide mapping Nairobi neighborhoods to their respective development zones.

## Regulatory Sources

The system's knowledge base is derived from the following documents located in the `document_resources` folder:
- National Building Code 2024
- Nairobi Integrated Urban Development Master Plan
- Physical and Land Use Planning Handbook (2025)
- Zoning of Nairobi (Ordinances for Zones 1-20)

## Installation and Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Build for production:
   ```bash
   npm run build
   ```

## Disclaimer

Zone Advisor is an advisory tool intended for preliminary assessment and educational purposes. It does not replace the formal approval process by the Nairobi City County government or other relevant regulatory authorities.
