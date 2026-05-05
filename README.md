# Crop Yield Prediction 🌾

A Machine Learning project that predicts agricultural crop yields based on environmental and geographical features using a LightGBM regressor pipeline.

## Overview
This project aims to accurately forecast crop yields in hectograms per hectare (hg/ha). The core of the project is a robust machine learning pipeline built with `scikit-learn` and `lightgbm`, which has been trained on historical agricultural data to capture complex, non-linear relationships between climate conditions and agricultural output.

## Dataset Features
The model takes the following inputs to make a prediction:
- **Area**: The country or geographical region (e.g., India, Brazil, Australia).
- **Item**: The specific crop type (e.g., Maize, Potatoes, Rice, Wheat).
- **Year**: The year of the harvest (1990 - 2026).
- **Average Rainfall**: Average annual rainfall in mm per year.
- **Pesticides**: Total pesticides used in tonnes.
- **Average Temperature**: Average annual temperature in Celsius.

## Download Dataset
https://www.kaggle.com/datasets/mrigaankjaswal/crop-yield-prediction-dataset?select=yield_df.csv

## Target Variable
- **hg/ha_yield**: The predicted crop yield measured in hectograms per hectare.

## Machine Learning Pipeline Architecture
The model utilizes a Scikit-Learn `Pipeline` coupled with a `TransformedTargetRegressor` to handle feature scaling and skewness effectively.

### 1. Preprocessing
- **Categorical Features** (`Area`, `Item`): Transformed using `OneHotEncoder` to convert categorical text data into a machine-readable format.
- **Numerical Features** (`pesticides_tonnes`): Transformed using a custom `FunctionTransformer` applying `np.log1p` to handle highly skewed distributions in pesticide usage data.

### 2. Model
- **Algorithm**: `LGBMRegressor` (Light Gradient Boosting Machine). Chosen for its high efficiency and performance on tabular datasets.
- **Target Transformation**: The target yield variable is highly skewed. To improve accuracy, the target is log-transformed during training using `np.log1p`, and automatically inversely transformed (`np.expm1`) during inference to return the true yield scale.

## Deployment Interface
While this is primarily a Machine Learning portfolio project, it includes a lightweight local deployment wrapper so the model can be tested interactively.

### Running the Model Locally
1. **Clone the repository**
   ```bash
   git clone <your-github-repo-url>
   cd "Crop Yield Prediction"
   ```

2. **Set up the environment** (Python 3.10 recommended)
   ```bash
   conda create -n cropyield python=3.10 -y
   conda activate cropyield
   ```

3. **Install Dependencies**
   Navigate to the backend directory and install the exact library versions the model was trained on:
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

4. **Start the Inference Server**
   ```bash
   uvicorn main:app --reload
   ```
   Open your browser to `http://127.0.0.1:8000` to interact with the trained `model.pkl` via the UI.
