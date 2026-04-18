# Design System: The Kinetic Editorial

## 1. Overview & Creative North Star
The Creative North Star for this design system is **"The Atmospheric Architect."** 

We are moving away from the "SaaS-standard" look—characterized by rigid grids and 1px borders—toward a high-fidelity, editorial experience optimized for deep-focus work. This system treats the Hubstaff OS not as a utility tool, but as a premium workspace. By leveraging intentional asymmetry, overlapping layers, and atmospheric depth, we create a UI that feels "kinetic"—as if the data is breathing. 

The goal is to provide a low-light environment where the user’s eyes are guided by tonal shifts and vibrant green accents rather than structural lines.

---

## 2. Colors & Atmospheric Layering
The palette is rooted in a deep slate foundation, designed to reduce ocular strain while maintaining high-end contrast.

*   **Background (`#0c1324`):** The void. Use this for the base canvas only.
*   **Primary (`#4be277`):** The pulse. Use for high-priority actions and active states.
*   **Primary Container (`#22c55e`):** The signature Hubstaff anchor. Use for subtle brand reinforcement and hover states.

### The "No-Line" Rule
**Explicit Instruction:** Designers are prohibited from using 1px solid borders to define sections or cards. Hierarchy must be established through color shifts.
*   **Sectioning:** Use `surface_container_low` for large content areas sitting on the `surface` background.
*   **Separation:** Instead of a divider, use a 1px gap to reveal the darker `background` color underneath, or a shift from `surface_container` to `surface_container_high`.

### The "Glass & Gradient" Rule
To escape the "flat box" aesthetic, floating elements (modals, dropdowns, or hovering cards) should utilize a **Glassmorphism** effect:
*   **Fill:** `surface_variant` at 60% opacity.
*   **Backdrop Blur:** 12px–20px.
*   **Gradients:** Use a subtle linear gradient on Primary CTAs moving from `primary` (`#4be277`) to `primary_container` (`#22c55e`) at a 135-degree angle. This adds "soul" to the kinetic movement of the UI.

---

## 3. Typography: The Editorial Voice
We use **Inter** as our sole typeface, relying on extreme scale and weight contrast to establish an editorial feel.

*   **Display (lg/md):** Used for "Big Data" moments—total hours tracked or high-level productivity scores. Use `letter-spacing: -0.04em` to create a tight, custom-type feel.
*   **Headline (lg/md):** These are your "Article Titles." They should sit with generous bottom margin (`spacing-8`) to allow the layout to breathe.
*   **Title (sm) & Label (md):** Used for metadata and card headers. Labels should often be in all-caps with `letter-spacing: 0.05em` to differentiate from body text.
*   **Body (md/lg):** Optimized for readability. Use `on_surface_variant` (`#bccbb9`) for secondary body text to reduce visual noise against the dark background.

---

## 4. Elevation & Depth: Tonal Stacking
In "The Atmospheric Architect," depth is a physical property. We do not use traditional shadows; we use **Tonal Layering**.

*   **The Layering Principle:** 
    1.  **Level 0 (Base):** `surface` (`#0c1324`)
    2.  **Level 1 (Sections):** `surface_container_low` (`#151b2d`)
    3.  **Level 2 (Cards):** `surface_container` (`#191f31`)
    4.  **Level 3 (Pop-overs):** `surface_container_highest` (`#2e3447`)

*   **Ambient Shadows:** For floating modals, use a shadow with a 40px blur, 0% spread, and 6% opacity, using the `primary` color as the shadow tint. This creates a "glow" rather than a "dark spot."
*   **The Ghost Border:** If a boundary is strictly required for accessibility, use `outline_variant` (`#3d4a3d`) at **15% opacity**. This creates a "whisper" of a line that disappears into the atmosphere.

---

## 5. Components

### Buttons
*   **Primary:** Gradient of `primary` to `primary_container`. Text: `on_primary` (Deep Green). 8px radius (`lg`).
*   **Secondary:** `surface_container_highest` fill with a `primary` text. No border.
*   **Tertiary:** Ghost style. `on_surface` text with a `primary` glow on hover.

### Cards & Lists
*   **The "No-Divider" Mandate:** Lists must never use horizontal rules. Separate list items using `spacing-2` and a subtle background hover shift to `surface_bright`.
*   **Card Styling:** Use `lg` (0.5rem/8px) corner radius. For intensive data cards, use `surface_container_low` for the header and `surface_container` for the body to create a "nested" look.

### Input Fields
*   **Default State:** Background `surface_container_lowest`, no border, `on_surface_variant` text.
*   **Focus State:** A 2px "Ghost Border" using `primary` at 40% opacity and a subtle `primary` outer glow (4px blur).

### Kinetic "Pulse" (New Component)
*   **The Status Orb:** For "Active Tracking" states, use a `primary` circle with a CSS animation that scales a 20% opacity `primary` ring outward. This provides the "Kinetic" feel in a low-light environment.

---

## 6. Do’s and Don’ts

### Do:
*   **Do** use asymmetrical spacing. A card might have `spacing-8` on the left and `spacing-12` on the right to create an editorial flow.
*   **Do** lean into "Surface Dim" for utility sidebars to make the main dashboard content "pop."
*   **Do** use `on_primary_fixed_variant` for text on green backgrounds to ensure AAA accessibility.

### Don’t:
*   **Don’t** use pure white (`#FFFFFF`). Use `on_surface` (`#dce1fb`) to avoid "retina burn" in dark mode.
*   **Don’t** use 1px solid borders for anything other than high-contrast accessibility requirements.
*   **Don’t** use standard "Drop Shadows" (Black/Grey). Always tint shadows with the surface or accent color.
*   **Don’t** crowd the interface. If a screen feels full, increase the `spacing` scale values. Editorial design requires the luxury of empty space.





==========================
1- Super Admin => owners and CEO's ==> Employees
2- Admins ==> Employees
3- Clients
4- Employees