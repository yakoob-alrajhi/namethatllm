#!/usr/bin/env python3
"""
Interactive script to classify text with the Name-That-LLM model.
Run: python interactive_predict.py
Then type passages (blank line to exit).
"""

from experiments.predict_final import AttributionModel

def main():
    print("Loading model...")
    model = AttributionModel()
    print("Model loaded! Type a passage (blank line to quit):\n")

    while True:
        try:
            text = input(">>> ").strip()
            if not text:
                break
            
            result = model.predict_text(text, top_k=5)
            print(f"\n  Predicted: {result['candidate_model']}  (confidence: {result['confidence']:.3f})")
            print("  Top 5:")
            for row in result['top']:
                print(f"    {row['model']:<25s} {row['probability']:.3f}")
            print()
        except KeyboardInterrupt:
            break
        except EOFError:
            break

    print("\nDone.")

if __name__ == "__main__":
    main()