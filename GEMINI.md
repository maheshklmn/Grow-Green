# Grow-Green Project Analysis

## Overview
Grow-Green is a monorepo application designed for plant disease diagnosis. It consists of two main parts:
1.  **Web Frontend:** A Next.js application using React and Tailwind CSS.
2.  **API Backend:** A Python Flask application serving a PyTorch-based machine learning model.

## Key Findings

### Frontend (`web/`)
-   **Framework:** Next.js (React).
-   **Styling:** Tailwind CSS.
-   **State/Data Fetching:** TanStack Query (React Query).
-   **Core Logic:** The critical logic resides in `web/src/components/image-box.tsx`.
-   **API Integration:** Currently, the frontend **does not** communicate with the local Flask API. Instead, it sends image data (base64) to an external third-party service, `plant.id` (Api-Key protected), for disease analysis.
-   **Components:**
    -   `image-box.tsx`: Handles image upload, conversion, and the external API call.
    -   `result.tsx`: Displays the diagnosis results.
    -   `home/page.tsx`: The main container for the application.

### Backend (`api/`)
-   **Framework:** Flask.
-   **ML Framework:** PyTorch.
-   **Functionality:** Exposes a single endpoint (`/`) that accepts an image file, processes it using a Convolutional Neural Network (CNN), and returns a disease prediction along with a remedy.
-   **Status:** Appears to be a fully functional standalone service but is currently disconnected from the frontend.

## Architecture & Dependencies
-   **Web:** Node.js, Next.js, React, Lucide React (icons), Radix UI (primitives).
-   **API:** Python 3.10+, Flask, PyTorch, Pillow, Numpy.

## Recommendations for Development
-   **API Integration:** If the goal is to use the local model, `web/src/components/image-box.tsx` needs to be refactored to point to the local Flask endpoint instead of `plant.id`.
-   **Environment Variables:** Verify API keys for `plant.id` if maintaining the current flow, or set up CORS and local network configurations if switching to the local API.
