import pandas as pd  # type: ignore
import numpy as np  # type: ignore
from sklearn.ensemble import IsolationForest  # type: ignore

class DataAnalyzer:
    def __init__(self, df: pd.DataFrame):
        self.df = df
        
    def get_numeric_columns(self):
        return self.df.select_dtypes(include=[np.number]).columns.tolist()

    def run_full_analysis(self):
        """Runs the complete analysis pipeline returning a metrics dictionary."""
        total_rows = len(self.df)
        total_columns = len(self.df.columns)
        total_cells = total_rows * total_columns
        
        if total_rows == 0:
            return {
                "total_rows": 0, "total_columns": total_columns,
                "missing": 0, "duplicates": 0, "outliers": 0, "anomalies": 0,
                "quality_score": 100
            }

        # 3. Detect missing values
        missing_count = int(self.df.isnull().sum().sum())
        
        # 4. Detect duplicate rows
        duplicate_count = int(self.df.duplicated().sum())
        
        # 5. Detect outliers (IQR method)
        outlier_count = self._count_outliers_iqr()
        
        # 6. Detect anomalies (Isolation Forest)
        anomaly_count = self._count_anomalies_if()
        
        # 7. Calculate Data Quality Score
        missing_ratio = missing_count / total_cells if total_cells else 0
        duplicates_ratio = duplicate_count / total_rows if total_rows else 0
        outliers_ratio = outlier_count / total_cells if total_cells else 0
        anomalies_ratio = anomaly_count / total_rows if total_rows else 0
        
        score = 100 - (
            (missing_ratio * 40) +
            (duplicates_ratio * 20) +
            (outliers_ratio * 20) +
            (anomalies_ratio * 20)
        )
        
        score = max(0, min(100, round(float(score), 2)))  # type: ignore
        
        return {
            "total_rows": total_rows,
            "total_columns": total_columns,
            "missing": missing_count,
            "duplicates": duplicate_count,
            "outliers": outlier_count,
            "anomalies": anomaly_count,
            "quality_score": score
        }

    def _count_outliers_iqr(self):
        numeric_cols = self.get_numeric_columns()
        if not numeric_cols:
            return 0
            
        outliers_total = 0
        for col in numeric_cols:
            Q1 = self.df[col].quantile(0.25)
            Q3 = self.df[col].quantile(0.75)
            IQR = Q3 - Q1
            lower_bound = Q1 - 1.5 * IQR
            upper_bound = Q3 + 1.5 * IQR
            
            # Count cells outside bounds
            outliers = ((self.df[col] < lower_bound) | (self.df[col] > upper_bound)).sum()
            outliers_total += int(outliers)
            
        return outliers_total
        
    def _count_anomalies_if(self):
        numeric_cols = self.get_numeric_columns()
        # Need at least one numeric column to run Isolation Forest, and sufficient rows
        if not numeric_cols or len(self.df) < 5:
            return 0
            
        # Fill missing values temporarily for IF
        df_imputed = self.df[numeric_cols].fillna(self.df[numeric_cols].median())
        
        try:
            clf = IsolationForest(contamination=0.05, random_state=42)
            preds = clf.fit_predict(df_imputed)
            # -1 indicates anomaly
            anomalies = (preds == -1).sum()  # type: ignore
            return int(anomalies)
        except Exception as e:
            print(f"Isolation Forest error: {e}")
            return 0
