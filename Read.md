# 🏥 HealthScan: Professional Medical Gallery Portal

A high-performance, single-page application (SPA) designed for medical administrators to manage, categorize, and archive diagnostic imaging assets (X-rays, MRIs, and Reports).

---

## 🚀 Key Interview Highlights

### **1. Advanced Asset Processing**
- **Base64 Engine**: Implements `FileReader` API to convert high-res diagnostic images into Base64 strings for instant client-side persistence.
- **Bulk Folder Ingestion**: Leverages the `webkitdirectory` attribute to allow administrators to "Mass Import" entire diagnostic folders in a single action.

### **2. Performance & UI/UX**
- **Instant Preview System**: Features a non-destructive image preview pipeline that allows users to verify assets before they are committed to the registry.
- **Reactive Display Engine**: Optimized JavaScript rendering loop that updates the grid instantly across categories without page reloads.
- **Glassmorphism Design**: Modern CSS architecture using SCSS variables, Flexbox, and CSS Grid for a premium "Institutional" feel.

### **3. Data Integrity**
- **Persistence Layer**: Custom `LocalStorage` sync logic ensuring data persists across sessions.
- **Error Resilient**: Robust input validation and empty-state handlers to prevent UI crashes even with zero data.

---

## 🛠️ Technology Stack
- **Languages**: HTML5, Vanilla JavaScript (ES6+), SCSS
- **Styling**: BEM-inspired CSS architecture, CSS Grid, Custom Keyframe Animations
- **Icons**: Font Awesome 6 (Diagnostic & Registry suite)
- **Deployment**: Configured for Vercel (vercel.json included)

---

## 📖 Operational Guide
1. **Initialize**: Open `index.html` to view the medical portal.
2. **Management**: Click **Management Panel** in the sidebar.
3. **Seeding**: If the database is empty, use the **"Load Diagnostic Samples"** banner to instantly populate the gallery with professional medical scans from the `/IMG` folder.
4. **Filtering**: Use the sidebar to filter assets by Radiography, MRI, or Reports.

---

## 🧼 Code Quality
- **Self-Documenting**: All JavaScript functions follow JSDoc-style documentation.
- **Responsive**: Pixel-perfect layout across Mobile (iPhone/Android) and Desktop (4K).
- **Clean Architecture**: Separation of concerns between UI (HTML), Styling (SCSS), and Logic (JS).

---
