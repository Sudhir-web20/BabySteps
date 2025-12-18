# 🍼 BabySteps – Smart Parenting Companion (0–1 Year)

BabySteps is an elegant, intuitive, and AI-powered mobile web application designed to help new parents navigate their baby’s first year with confidence. Featuring a modern card-based UI, it provides personalized milestones, health tracking, and empathetic AI guidance.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/built%20with-React-61DAFB.svg)
![Tailwind](https://img.shields.io/badge/styling-Tailwind%20CSS-38B2AC.svg)
![AI](https://img.shields.io/badge/Powered%20by-Google%20Gemini-orange.svg)

## ✨ Key Features

- **🏠 Interactive Dashboard**: A glanceable view of your baby's current age, today's feeding stats, and personalized daily tips.
- **📈 Growth & Milestones**: Track developmental progress tailored to your baby's specific week.
- **💉 Health & Wellness**: Auto-generated vaccination schedule based on the **Indian National Immunization Schedule (NIS)**.
- **🍼 Routine Logging**: High-fidelity, validated forms for logging feedings (ml/method), sleep duration, diaper changes, and baths.
- **🤖 MomBot AI Assistant**: A warm, knowledgeable AI powered by Google Gemini to answer parenting queries and provide emotional support.
- **💾 Smart Persistence**: All data is saved locally via `localStorage`, ensuring your logs and settings survive refreshes and tab closes.
- **🎨 Premium UI/UX**: Glassmorphism aesthetic, soft pastel palettes, and fluid animations for an emotionally comforting experience.

## 🛠️ Tech Stack

- **Frontend**: React (ES6+), TypeScript
- **Styling**: Tailwind CSS
- **AI Integration**: Google GenAI SDK (Gemini 2.5/3 Flash)
- **Icons**: Lucide-inspired SVG components
- **State Management**: React Hooks + LocalStorage Persistence

## 🚀 Local Setup

To run BabySteps on your local machine:

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-username/babysteps.git
   cd babysteps
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env` file in the root directory and add your Google Gemini API Key:
   ```env
   API_KEY=your_gemini_api_key_here
   ```

4. **Start the development server**:
   ```bash
   npm run dev
   ```

## 📋 Roadmap

- [ ] **Growth Charts**: Visualizing height/weight trends over time.
- [ ] **Memory Journal**: Upload photos and notes for a digital baby book.
- [ ] **Multi-Child Support**: Switch between different baby profiles.
- [ ] **Push Notifications**: Reminders for upcoming vaccines or scheduled feeds.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---
*Created with ❤️ for new parents everywhere.*
