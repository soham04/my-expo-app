/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all files that contain Nativewind classes.
  content: [
    "./App.tsx",
    "./app/**/*.{js,jsx,ts,tsx}",       // <- for Expo Router files
    "./screens/**/*.{js,jsx,ts,tsx}",   // <- for your screens
    "./components/**/*.{js,jsx,ts,tsx}" // <- if you use shared UI components
  ], presets: [require("nativewind/preset")],
  theme: {
    extend: {},
  },
  plugins: [],
}