# 🎨 Smart Grocery Inventory System - Design System

## Color Palette Overview

### Admin Side - Professional & Minimal (SaaS Look)
A clean, professional design system using soft dark green with white cards for a modern inventory management interface.

```
├─ Primary Green: #16A34A (Soft Dark Green)
├─ Primary Light: #22C55E (Fresh Green)
├─ Background: #F8FAFC (Light Gray/Minimal)
├─ Sidebar: #FFFFFF (White)
├─ Card: #FFFFFF (White)
├─ Text: #111827 (Dark Text)
├─ Secondary Text: #6B7280 (Medium Gray)
├─ Border: #E5E7EB (Light Border)
└─ Hover: #DCFCE7 (Light Green Hover)
```

### User Side - Modern E-commerce (Blinkit/Zepto Style)
A fresh, modern ecommerce design with bright green accents for a friendly shopping experience.

```
├─ Primary Green: #22C55E (Fresh Green - CTAs)
├─ Background: #FFFFFF (Pure White)
├─ Section Background: #F3F4F6 (Light Gray Section)
├─ Card: #FFFFFF (White Cards)
├─ Text: #111827 (Dark Text)
├─ Secondary Text: #6B7280 (Gray Text)
├─ Border: #E5E7EB (Light Border)
└─ Offer Banner: #DCFCE7 (Light Green Banner)
```

### Dark Mode - Premium Feel
Optional dark mode for both admin and user sides with proper contrast.

```
├─ Background: #111827 (Dark Background)
├─ Cards: #1F2937 (Dark Cards)
├─ Text: #F9FAFB (Light Text)
├─ Borders: #374151 (Dark Border)
└─ Accent Green: #22C55E (Bright Green Accent)
```

---

## Component Styling Guide

### Admin Components

#### Sidebar
- **Background**: White (#FFFFFF) | Dark (#1F2937)
- **Border**: Light Gray (#E5E7EB) | Dark (#374151)
- **Active Item**: Background #DCFCE7, Text #16A34A
- **Hover Item**: Background #F3F4F6, Text #111827
- **Icon Color**: Dynamic based on state

#### Topbar
- **Background**: White (#FFFFFF) | Dark (#1F2937)
- **Search Box**: Background #F3F4F6, Border #E5E7EB
- **Focus Ring**: #22C55E with 10% opacity
- **Notification Badge**: Red (#EF4444)
- **User Avatar**: Green gradient (linear-gradient(135deg, #22C55E, #16A34A))

#### Dashboard Cards (Admin Cards)
- **Background**: White (#FFFFFF) | Dark (#1F2937)
- **Border**: Light gray (#E5E7EB) | Dark (#374151)
- **Shadow**: Soft shadows (0 2px 8px rgba(0,0,0,0.06))
- **Hover Shadow**: Elevated (0 8px 16px rgba(0,0,0,0.12))
- **Text Color**: Dark (#111827) | Light (#F9FAFB)
- **Secondary Text**: Gray (#6B7280) | Light Gray (#9CA3AF)

### User Components

#### Navbar
- **Background**: White with blur (#FFFFFF) | Dark (#1F2937)
- **Logo Color**: Green (#22C55E)
- **Search Bar**: Background #F3F4F6, Focus border #22C55E
- **Action Buttons**: Transparent hover backgrounds with green icons on hover
- **Badges**: Green (#22C55E) for cart, Red (#EF4444) for wishlist

#### Product Cards
- **Background**: White (#FFFFFF) | Dark (#1F2937)
- **Border**: Light (#E5E7EB) | Dark (#374151)
- **Price Text**: Green (#22C55E) - bright and bold
- **Category Tag**: Uppercase green (#22C55E)
- **Add Button**: Green gradient with shadow
- **Hover Effect**: Card lifts with green border highlight

---

## Button Styles

### Primary Buttons (Admin)
```css
.btn-primary {
  background: #16A34A;
  color: white;
  hover: #22C55E;
  focus-ring: rgba(34, 197, 94, 0.3)
}
```

### User CTA Buttons
```css
.btn-user-primary {
  background: #22C55E;
  color: white;
  hover: rgba(34, 197, 94, 0.9)
  shadow: 0 4px 12px rgba(34, 197, 94, 0.3)
}
```

---

## Typography

### Font Family
- **Font**: Inter (Sans-serif)
- **Import**: `@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');`

### Font Weights
- **Light**: 300
- **Regular**: 400
- **Medium**: 500
- **Semibold**: 600
- **Bold**: 700
- **Extrabold**: 800

### Font Sizes
- **Admin Headlines**: 2xl-4xl
- **Admin Body**: sm-base
- **User Headlines**: lg-2xl
- **User Body**: sm-base
- **Labels/Tags**: xs-sm

---

## Spacing & Sizing

### Padding
- **Compact**: 4-8px (buttons, small components)
- **Standard**: 12-16px (cards, sections)
- **Spacious**: 20-24px (major sections)
- **Large**: 32px+ (page sections)

### Border Radius
- **Tight**: 8px (inputs, small components)
- **Default**: 12-14px (cards, buttons)
- **Rounded**: 16-18px (product cards)
- **Full**: 50% (avatars, badges)

### Shadows
- **Subtle**: 0 2px 8px rgba(0,0,0,0.06)
- **Soft**: 0 4px 12px rgba(0,0,0,0.08)
- **Medium**: 0 8px 16px rgba(0,0,0,0.12)
- **Heavy**: 0 16px 32px rgba(0,0,0,0.15)

---

## Transitions & Animations

### Duration
- **Quick**: 150-200ms (hover effects, simple transitions)
- **Standard**: 250-300ms (card lifts, modal animations)
- **Smooth**: 400-500ms (page transitions, complex animations)

### Timing Function
- **Default**: ease (smooth, natural feel)
- **Cubic**: cubic-bezier(0.4, 0, 0.2, 1) (for modern, premium feel)

### Examples
- **Button Hover**: transform 200ms, box-shadow 200ms
- **Card Hover**: all 250ms cubic-bezier(0.4, 0, 0.2, 1)
- **Input Focus**: all 200ms with ring 300ms

---

## Badges & Alerts

### Success Badge
```css
background: #DCFCE7 (light green)
text: #16A34A (dark green)
```

### Warning Badge
```css
background: #FEF3C7 (light yellow)
text: #D97706 (dark yellow)
```

### Danger Badge
```css
background: #FEE2E2 (light red)
text: #DC2626 (dark red)
```

### Info Badge
```css
background: #DBEAFE (light blue)
text: #2563EB (dark blue)
```

---

## Design Principles

✨ **Premium Feel**
- Soft shadows, not harsh ones
- Smooth transitions and animations
- Plenty of breathing room (generous spacing)
- Clean, minimal aesthetic

🎯 **User Focused**
- Clear hierarchy (important elements stand out)
- Good contrast for readability
- Interactive elements are discoverable
- Feedback is immediate and visible

🚀 **Modern & Professional**
- Inter font for contemporary look
- Rounded corners (not too much, just right)
- Subtle gradients (not overdone)
- Dark mode support for accessibility

🌳 **Brand Colors**
- Green is primary (growth, freshness, trust)
- White for cleanliness
- Gray for neutrality
- Red only for critical alerts/errors

---

## Responsive Design

### Breakpoints
- **Mobile**: < 640px (single column, touch-friendly)
- **Tablet**: 640px - 1024px (two columns, balanced)
- **Desktop**: > 1024px (full multi-column layout)

### Mobile Considerations
- **Touch Target Size**: Minimum 44x44px
- **Font Sizes**: Slightly larger on mobile (readability)
- **Margins/Padding**: More compact on small screens
- **Navigation**: Collapsible or simplified

---

## Implementation Notes

### CSS Classes Available
- `.admin-card` - For admin side cards
- `.user-card` - For user side cards  
- `.btn-primary` - Primary button (admin)
- `.btn-user-primary` - Primary button (user)
- `.badge-success` - Success badge
- `.badge-warning` - Warning badge
- `.nav-item-active` - Active navigation item
- `.nav-item-inactive` - Inactive navigation item

### Tailwind Integration
All colors are defined in Tailwind theme and can be used with:
```html
<div class="bg-admin-primary text-white">
<div class="border border-admin-border">
<div class="dark:bg-dark-card">
```

### Dark Mode Toggle
Theme switching is handled by `.dark` class on `<html>` element.
ThemeContext in React manages the toggle and localStorage persistence.

---

## Color Contrast & Accessibility

✅ **WCAG Compliant**
- Text contrast ratios meet WCAG AA standards
- All interactive elements have proper focus states
- Dark mode provides proper contrast for all text
- Color is never the only way to communicate

---

## Future Considerations

- Consider adding more shades for each primary color
- Might expand palette for seasonal promotions
- Plan for white-label customization
- Ensure accessibility for colorblind users

---

*Last Updated: May 2026*
*Design System Version: 1.0*
