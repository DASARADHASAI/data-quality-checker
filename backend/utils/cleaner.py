import pandas as pd  # type: ignore
import numpy as np  # type: ignore

class DataCleaner:
    def __init__(self, df: pd.DataFrame):
        self.df = df.copy()
        
    def clean_data(self, drop_duplicates=True, cap_outliers=True, outlier_cols=None, fill_missing=True, drop_anomalies=True):
        """Applies data cleaning logic according to parameters."""
        
        # Drop duplicates
        if drop_duplicates:
            self.df = self.df.drop_duplicates()
            
        # Handle Missing Values
        if fill_missing:
            for col in self.df.columns:
                if self.df[col].isnull().any():
                    if pd.api.types.is_numeric_dtype(self.df[col]):
                        self.df[col] = self.df[col].fillna(self.df[col].median())
                    else:
                        mode_val = self.df[col].mode()
                        self.df[col] = self.df[col].fillna(mode_val[0] if not mode_val.empty else "Unknown")
            
        # Cap outliers
        if cap_outliers and outlier_cols:
            self._cap_outliers_iqr(outlier_cols)
            
        # Drop anomalies
        if drop_anomalies:
            numeric_cols = self.df.select_dtypes(include=[np.number]).columns.tolist()
            if numeric_cols and len(self.df) >= 5:
                from sklearn.ensemble import IsolationForest  # type: ignore
                df_imputed = self.df[numeric_cols].fillna(self.df[numeric_cols].median())
                try:
                    clf = IsolationForest(contamination=0.05, random_state=42)
                    preds = clf.fit_predict(df_imputed)
                    self.df = self.df[preds != -1]
                except Exception as e:
                    pass
            
        return self.df

    def _cap_outliers_iqr(self, columns):
        """Caps outliers to the 1.5*IQR bounds to retain data while reducing extreme impact."""
        for col in columns:
            if col in self.df.columns and pd.api.types.is_numeric_dtype(self.df[col]):
                Q1 = self.df[col].quantile(0.25)
                Q3 = self.df[col].quantile(0.75)
                IQR = Q3 - Q1
                lower_bound = Q1 - 1.5 * IQR
                upper_bound = Q3 + 1.5 * IQR
                
                # Cap the values
                self.df[col] = np.where(self.df[col] < lower_bound, lower_bound, self.df[col])
                self.df[col] = np.where(self.df[col] > upper_bound, upper_bound, self.df[col])
