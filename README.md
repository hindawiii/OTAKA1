# OtakoGo

# Otaku Go - Interactive Login/Register UI

## Project: Otaku Go (أوتاكو جو) - Anime Community App

Build the EXACT interactive login/register screen described below using React Native + CSS. Follow every detail precisely.

---

## 🎭 INTERACTIVE ANIME CHARACTER (Center Top)

Create a cute chibi anime character above the login card with these EXACT interactive behaviors:

### Character Design:

- Head: rounded oval, skin-tone gradient (#ffe0d0 to #ffd0c0)

- Hair: dark purple gradient (#2d1b4e to #1a0f2e) with side strands

- Accessory: red band with gold star on top

- Eyes: anime-style large eyes with:

  - White sclera

  - Teal gradient iris (#4ECDC4 to #2d8a84)

  - Dark pupil

  - Two white shine reflections

  - Black outline border

- Eyebrows: small curved lines above eyes

- Blush: pink oval cheeks

- Mouth: small curved line (changes expression)

### INTERACTIONS (CRITICAL - Must Work Exactly):

1. **EYE TRACKING**: When user types in email/username fields, pupils move RIGHT following text length (max 4px offset). Use onChangeText to calculate offset.

2. **BLINKING**: Eyes blink automatically every 4 seconds (scaleY animation).

3. **PASSWORD COVER**: When ANY password field is focused:

   - Eyes get covered by skin-colored eyelids (scaleY from 0 to 1)

   - Two small hands appear from bottom covering the eyes

   - Eyebrows raise up

   - Mouth becomes surprised (small O shape)

   - When password field loses focus AND no other password field is focused: reverse all animations

4. **TYPING BOUNCE**: Character head bounces gently while typing.

5. **SMILE ON TYPE**: Mouth smiles when text length &gt; 0 in any field.

6. **TAB EXPRESSION**:

   - Login tab: normal smile

   - Register tab: surprised/excited expression

---

## 🎨 CARD DESIGN (Below Character)

### Card Style:

- Background: rgba(22, 33, 62, 0.85) with backdrop-filter: blur(20px)

- Border: 1px solid rgba(255,255,255,0.08)

- Border-radius: 24px

- Top border: animated gradient line (red → yellow → teal → red, moving)

- Shadow: deep shadow with inner highlight

- Padding: 50px top, 28px sides/bottom

### Tabs (Inside Card):

- Two tabs: "تسجيل الدخول" | "إنشاء حساب"

- Active tab: gradient red background (#FF6B6B to #FF8E8E), white text, shadow

- Inactive tab: transparent, gray text

- Tab container: dark rounded background with 4px padding

### Forms:

**Login Form:**

- Field 1: "البريد الإلكتروني أو اسم الأوتاكو" with 👤 icon

- Field 2: "كلمة المرور" with 🔒 icon + eye toggle button

- Submit button: "دخول إلى الساحة 🏯" - gradient red, rounded, shine hover effect

**Register Form:**

- Field 1: "اسم الأوتاكو" with ⚔️ icon

- Field 2: "البريد الإلكتروني" with 📧 icon

- Field 3: "كلمة المرور" with 🔒 icon + eye toggle

- Field 4: "تأكيد كلمة المرور" with 🔐 icon + eye toggle

- Submit button: "انضمام إلى الساحة 🎌" - same style

### Input Fields Style:

- Background: rgba(0,0,0,0.3)

- Border: 2px solid rgba(255,255,255,0.08)

- Border-radius: 14px

- Padding: 14px 42px 14px 14px (RTL)

- Text color: white

- Focus state: border turns #FF6B6B, glow shadow, label turns red

- Icons on RIGHT side (RTL)

- Placeholder: semi-transparent gray

### Divider + Social Login:

- Divider line with "أو" text in center

- Two social buttons: Google (🔴) and Discord (💬)

- Style: dark background, subtle border, hover lift effect

### Forgot Password:

- Link below: "نسيت كلمة المرور؟" in red, hover turns yellow

---

## 🌌 BACKGROUND

- Deep dark gradient: #0a0a1a → #1a1a3e → #0d0d2b

- 80 animated twinkling stars (random positions, sizes, opacity)

- 3 shooting stars (diagonal lines with fade)

- 15 floating colored particles (red, teal, yellow, pink) rising from bottom

- All background elements: pointer-events: none

---

## 📱 HEADER (Above Character)

- Title: "أوتاكو جو" - large bold text with gradient (red → yellow → teal)

- Subtitle: "عالم الأنمي في جيبك" - gray text

- Use Tajawal Arabic font (Google Fonts)

---

## ⚡ ANIMATIONS & EFFECTS

1. **Page Load**: Container fades in + slides up (0.8s ease)

2. **Form Switch**: Fade + slide animation between login/register

3. **Button Hover**: Lift up + enhanced shadow + shine sweep effect

4. **Button Loading**: Show spinner, hide text

5. **Error Shake**: Card shakes horizontally on validation error

6. **Star Twinkle**: Random opacity animation

7. **Gradient Line**: Infinite horizontal movement on card top

---

## 🎯 BEHAVIOR LOGIC

- Password toggle: 👁️ shows password (reveals eyes), 🙈 hides password (covers eyes)

- Form validation: Check password match on register, shake card if mismatch

- Social buttons: Scale down on click, console log provider

- Forgot password: Shake card + alert message

---

## 🎨 COLOR PALETTE (Exact Hex)

````javascript

const colors = {

  primary: '#FF6B6B',

  primaryLight: '#FF8E8E',

  secondary: '#4ECDC4',

  accent: '#FFE66D',

  dark: '#0a0a1a',

  darker: '#1a1a3e',

  card: '#16213E',

  cardBg: 'rgba(22, 33, 62, 0.85)',

  text: '#FFFFFF',

  textMuted: '#a0a0c0',

  border: 'rgba(255, 255, 255, 0.08)',

  skin: '#ffe0d0',

  skinDark: '#ffd0c0',

  hair: '#2d1b4e',

  hairDark: '#1a0f2e',

  eyeIris: '#4EC

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/d2212147-c457-4aeb-86a5-9d822cbaa8d9).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
````
