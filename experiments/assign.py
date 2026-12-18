"""Group passages by topic from text only, then give each model at most ceil(n/18)
passages per group (exactly one per model for an 18-passage prompt)."""
import math
import numpy as np
from scipy.optimize import linear_sum_assignment
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.cluster import AgglomerativeClustering

def topic_groups(texts, n_classes=18):
    k = max(1, round(len(texts) / n_classes))
    X = TfidfVectorizer(stop_words='english', sublinear_tf=True, min_df=2 if len(texts) > 40 else 1).fit_transform(texts)
    if k == 1:
        return np.zeros(len(texts), dtype=int)
    return AgglomerativeClustering(n_clusters=k, metric='cosine', linkage='average').fit_predict(X.toarray())

def assign(P, groups):
    pred = P.argmax(1).copy()
    C = P.shape[1]
    for g in np.unique(groups):
        idx = np.flatnonzero(groups == g)
        cap = math.ceil(len(idx) / C)
        cost = np.repeat(-np.log(P[idx] + 1e-9), cap, axis=1)  # each model gets `cap` slots
        r, c = linear_sum_assignment(cost)
        pred[idx[r]] = c // cap
    return pred
