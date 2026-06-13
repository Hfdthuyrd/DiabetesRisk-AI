"""
Diabetes Risk Prediction - Framework & Results Visualization Generator
======================================================================
This script generates professional visualizations for the research framework
and results summary.

Run: python generate_framework_visuals.py
"""

import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch
import numpy as np
import os

# Create output directory
os.makedirs('visuals', exist_ok=True)

# Set style
plt.style.use('seaborn-v0_8-whitegrid')

# ═══════════════════════════════════════════════════════════════════════════════
# 1. RESEARCH FRAMEWORK DIAGRAM
# ═══════════════════════════════════════════════════════════════════════════════

def create_framework_diagram():
    fig, ax = plt.subplots(figsize=(16, 12))
    ax.set_xlim(0, 16)
    ax.set_ylim(0, 12)
    ax.axis('off')

    # Title
    ax.text(8, 11.5, 'Diabetes Risk Prediction Framework',
            fontsize=20, fontweight='bold', ha='center', va='center',
            bbox=dict(boxstyle='round,pad=0.5', facecolor='#2C3E50', edgecolor='none'),
            color='white')

    # Main pipeline boxes
    boxes = [
        (1, 8, 3, 1.5, 'DATA\nCOLLECTION', '#3498DB'),
        (5, 8, 3, 1.5, 'DATA\nPREPROCESSING', '#9B59B6'),
        (9, 8, 3, 1.5, 'MODEL\nTRAINING', '#E74C3C'),
        (13, 8, 2.5, 1.5, 'RISK\nPREDICTION', '#27AE60')
    ]

    for x, y, w, h, text, color in boxes:
        rect = FancyBboxPatch((x, y), w, h, boxstyle='round,pad=0.05',
                               facecolor=color, edgecolor='white', linewidth=2)
        ax.add_patch(rect)
        ax.text(x + w/2, y + h/2, text, fontsize=11, fontweight='bold',
                ha='center', va='center', color='white')

    # Arrows between boxes
    for i in range(3):
        x_start = boxes[i][0] + boxes[i][2]
        x_end = boxes[i+1][0]
        y = boxes[i][1] + boxes[i][3]/2
        ax.annotate('', xy=(x_end, y), xytext=(x_start, y),
                    arrowprops=dict(arrowstyle='->', color='#2C3E50', lw=2))

    # Data categories (6 boxes below)
    categories = [
        (0.5, 5, 2.2, 1.2, 'Demographic\n(2 features)', '#E8F6F3'),
        (3, 5, 2.2, 1.2, 'Anthropometric\n(3 features)', '#EBF5FB'),
        (5.5, 5, 2.2, 1.2, 'Lifestyle\n(5 features)', '#FEF9E7'),
        (8, 5, 2.2, 1.2, 'Lab Tests\n(6 features)', '#FDEDEC'),
        (10.5, 5, 2.2, 1.2, 'Stress/Sleep\n(5 features)', '#F5EEF8'),
        (13, 5, 2.2, 1.2, 'Medical Hx\n(2 features)', '#E8F8F5')
    ]

    for x, y, w, h, text, color in categories:
        rect = FancyBboxPatch((x, y), w, h, boxstyle='round,pad=0.03',
                               facecolor=color, edgecolor='#2C3E50', linewidth=1.5)
        ax.add_patch(rect)
        ax.text(x + w/2, y + h/2, text, fontsize=9, fontweight='bold',
                ha='center', va='center', color='#2C3E50')

    # Connect categories to Data Collection
    for cat in categories:
        ax.plot([cat[0] + cat[2]/2, 2.5], [cat[1] + cat[3], 8],
                color='#BDC3C7', linestyle='--', linewidth=1)

    # Model details box
    model_box = FancyBboxPatch((8.5, 2), 4, 2.5, boxstyle='round,pad=0.05',
                                facecolor='#FCF3CF', edgecolor='#F39C12', linewidth=2)
    ax.add_patch(model_box)

    model_text = """Random Forest Classifier
━━━━━━━━━━━━━━━━━━━━━━━
• n_estimators: 300
• class_weight: balanced
• max_depth: 10
• Accuracy: 99%
• ROC-AUC: 1.00"""

    ax.text(10.5, 3.25, model_text, fontsize=9, ha='center', va='center',
            fontfamily='monospace', color='#2C3E50')

    # Arrow from Model Training to details
    ax.annotate('', xy=(10.5, 4.5), xytext=(10.5, 8),
                arrowprops=dict(arrowstyle='->', color='#F39C12', lw=2))

    # Output box
    output_box = FancyBboxPatch((13, 2), 2.5, 2.5, boxstyle='round,pad=0.05',
                                 facecolor='#D5F5E3', edgecolor='#27AE60', linewidth=2)
    ax.add_patch(output_box)

    output_text = """OUTPUT
━━━━━━━━━
Risk: 0/1

Low Risk
(FBS < 100)

High Risk
(FBS ≥ 100)"""

    ax.text(14.25, 3.25, output_text, fontsize=9, ha='center', va='center',
            fontfamily='monospace', color='#2C3E50')

    # Stats box
    stats_box = FancyBboxPatch((0.5, 2), 3.5, 2.5, boxstyle='round,pad=0.05',
                                facecolor='#EBF5FB', edgecolor='#3498DB', linewidth=2)
    ax.add_patch(stats_box)

    stats_text = """DATASET
━━━━━━━━━━━━━━
• Samples: 377
• Features: 21
• Categories: 6
• Target: Binary
• Train/Test: 75/25"""

    ax.text(2.25, 3.25, stats_text, fontsize=9, ha='center', va='center',
            fontfamily='monospace', color='#2C3E50')

    plt.tight_layout()
    plt.savefig('visuals/00_research_framework.png', dpi=300, bbox_inches='tight',
                facecolor='white', edgecolor='none')
    plt.close()
    print("[OK] Created: visuals/00_research_framework.png")


# ═══════════════════════════════════════════════════════════════════════════════
# 2. FEATURE IMPORTANCE SUMMARY
# ═══════════════════════════════════════════════════════════════════════════════

def create_feature_importance_summary():
    fig, axes = plt.subplots(1, 2, figsize=(16, 8))

    # Data
    features = ['FBS', 'HOMA-IR', 'Waist Circum.', 'Weight', 'BMI',
                'HDL CHO', 'No. of Meals', 'Activity', 'TG', 'Total CHO']
    importance = [0.277, 0.162, 0.122, 0.111, 0.072, 0.042, 0.033, 0.031, 0.030, 0.027]
    categories = ['Lab', 'Lab', 'Anthro', 'Anthro', 'Anthro',
                  'Lab', 'Life', 'Life', 'Lab', 'Lab']

    colors = {'Lab': '#E74C3C', 'Anthro': '#3498DB', 'Life': '#27AE60'}
    bar_colors = [colors[c] for c in categories]

    # Left: Horizontal bar chart
    ax1 = axes[0]
    bars = ax1.barh(range(len(features)), importance, color=bar_colors,
                    edgecolor='white', linewidth=2)
    ax1.set_yticks(range(len(features)))
    ax1.set_yticklabels(features, fontsize=11)
    ax1.invert_yaxis()
    ax1.set_xlabel('Importance Score', fontsize=12, fontweight='bold')
    ax1.set_title('Top 10 Feature Importance', fontsize=14, fontweight='bold')

    for i, (bar, val) in enumerate(zip(bars, importance)):
        ax1.text(val + 0.005, i, f'{val:.1%}', va='center', fontsize=10, fontweight='bold')

    # Legend
    legend_elements = [mpatches.Patch(facecolor=colors['Lab'], label='Laboratory Tests'),
                       mpatches.Patch(facecolor=colors['Anthro'], label='Anthropometric'),
                       mpatches.Patch(facecolor=colors['Life'], label='Lifestyle')]
    ax1.legend(handles=legend_elements, loc='lower right', fontsize=10)

    # Right: Sector pie chart
    ax2 = axes[1]
    sectors = ['Laboratory\nTests', 'Anthropometric', 'Lifestyle', 'Stress &\nSleep', 'Demographic']
    sector_values = [56.2, 30.6, 7.8, 4.9, 0.6]
    sector_colors = ['#E74C3C', '#3498DB', '#27AE60', '#9B59B6', '#F39C12']

    wedges, texts, autotexts = ax2.pie(sector_values, labels=sectors, autopct='%1.1f%%',
                                        colors=sector_colors, explode=[0.08, 0.02, 0.02, 0.02, 0.02],
                                        shadow=True, startangle=90)

    for autotext in autotexts:
        autotext.set_fontsize(11)
        autotext.set_fontweight('bold')

    ax2.set_title('Sector Contribution to Prediction', fontsize=14, fontweight='bold')

    plt.suptitle('Diabetes Risk - Feature Importance Analysis', fontsize=16, fontweight='bold', y=1.02)
    plt.tight_layout()
    plt.savefig('visuals/09_feature_importance_summary.png', dpi=300, bbox_inches='tight', facecolor='white')
    plt.close()
    print("[OK] Created: visuals/09_feature_importance_summary.png")


# ═══════════════════════════════════════════════════════════════════════════════
# 3. RESULTS SUMMARY INFOGRAPHIC
# ═══════════════════════════════════════════════════════════════════════════════

def create_results_infographic():
    fig, ax = plt.subplots(figsize=(14, 10))
    ax.set_xlim(0, 14)
    ax.set_ylim(0, 10)
    ax.axis('off')

    # Title
    ax.text(7, 9.5, 'DIABETES RISK PREDICTION - KEY RESULTS',
            fontsize=18, fontweight='bold', ha='center', va='center',
            color='#2C3E50')

    # Horizontal line
    ax.plot([1, 13], [9, 9], color='#3498DB', linewidth=3)

    # Key metrics boxes
    metrics = [
        (1, 7.5, '377', 'Total\nSamples', '#3498DB'),
        (3.5, 7.5, '21', 'Features\nUsed', '#9B59B6'),
        (6, 7.5, '99%', 'Model\nAccuracy', '#27AE60'),
        (8.5, 7.5, '1.00', 'ROC-AUC\nScore', '#E74C3C'),
        (11, 7.5, '6', 'Data\nCategories', '#F39C12')
    ]

    for x, y, value, label, color in metrics:
        circle = plt.Circle((x + 0.8, y), 0.7, color=color, alpha=0.9)
        ax.add_patch(circle)
        ax.text(x + 0.8, y, value, fontsize=16, fontweight='bold',
                ha='center', va='center', color='white')
        ax.text(x + 0.8, y - 1.1, label, fontsize=9, fontweight='bold',
                ha='center', va='center', color='#2C3E50')

    # Top 5 Features section
    ax.text(3.5, 5.2, 'TOP 5 PREDICTORS', fontsize=12, fontweight='bold',
            ha='center', color='#2C3E50')
    ax.plot([1, 6], [5, 5], color='#2C3E50', linewidth=1)

    top_features = [
        ('1. FBS', '27.7%', '#E74C3C'),
        ('2. HOMA-IR', '16.2%', '#E74C3C'),
        ('3. Waist', '12.2%', '#3498DB'),
        ('4. Weight', '11.1%', '#3498DB'),
        ('5. BMI', '7.2%', '#3498DB')
    ]

    for i, (name, pct, color) in enumerate(top_features):
        y = 4.5 - i * 0.6
        ax.text(1.5, y, name, fontsize=10, va='center', color='#2C3E50')
        bar_width = float(pct.replace('%', '')) / 30 * 3
        rect = mpatches.FancyBboxPatch((3, y - 0.15), bar_width, 0.3,
                                        boxstyle='round,pad=0.02', facecolor=color, alpha=0.8)
        ax.add_patch(rect)
        ax.text(3 + bar_width + 0.2, y, pct, fontsize=9, fontweight='bold',
                va='center', color='#2C3E50')

    # Sector Contribution section
    ax.text(10.5, 5.2, 'SECTOR CONTRIBUTION', fontsize=12, fontweight='bold',
            ha='center', color='#2C3E50')
    ax.plot([8, 13], [5, 5], color='#2C3E50', linewidth=1)

    sectors = [
        ('Laboratory', '56.2%', '#E74C3C'),
        ('Anthropometric', '30.6%', '#3498DB'),
        ('Lifestyle', '7.8%', '#27AE60'),
        ('Stress/Sleep', '4.9%', '#9B59B6'),
        ('Demographic', '0.6%', '#F39C12')
    ]

    for i, (name, pct, color) in enumerate(sectors):
        y = 4.5 - i * 0.6
        ax.text(8.2, y, name, fontsize=10, va='center', color='#2C3E50')
        bar_width = float(pct.replace('%', '')) / 60 * 3
        rect = mpatches.FancyBboxPatch((10.5, y - 0.15), bar_width, 0.3,
                                        boxstyle='round,pad=0.02', facecolor=color, alpha=0.8)
        ax.add_patch(rect)
        ax.text(10.5 + bar_width + 0.2, y, pct, fontsize=9, fontweight='bold',
                va='center', color='#2C3E50')

    # Key Finding box
    finding_box = mpatches.FancyBboxPatch((1, 0.3), 12, 1.2, boxstyle='round,pad=0.05',
                                           facecolor='#FEF9E7', edgecolor='#F39C12', linewidth=2)
    ax.add_patch(finding_box)

    key_finding = """KEY FINDING: Laboratory tests (FBS, HOMA-IR) are the strongest predictors of diabetes risk,
contributing over 56% of the model's predictive power. Anthropometric measures (BMI, Waist, Weight) are second most important at 30.6%."""

    ax.text(7, 0.9, key_finding, fontsize=10, ha='center', va='center',
            color='#2C3E50', style='italic')

    plt.tight_layout()
    plt.savefig('visuals/10_results_infographic.png', dpi=300, bbox_inches='tight', facecolor='white')
    plt.close()
    print("[OK] Created: visuals/10_results_infographic.png")


# ═══════════════════════════════════════════════════════════════════════════════
# MAIN EXECUTION
# ═══════════════════════════════════════════════════════════════════════════════

if __name__ == "__main__":
    print("\n" + "="*60)
    print("  GENERATING FRAMEWORK & RESULTS VISUALIZATIONS")
    print("="*60 + "\n")

    create_framework_diagram()
    create_feature_importance_summary()
    create_results_infographic()

    print("\n" + "="*60)
    print("  ALL VISUALIZATIONS GENERATED SUCCESSFULLY!")
    print("="*60)
    print("\nFiles saved to 'visuals/' folder:")
    print("  • 00_research_framework.png")
    print("  • 09_feature_importance_summary.png")
    print("  • 10_results_infographic.png")
    print()
