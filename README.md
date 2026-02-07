# FinPulse Dashboard

<div align="center">
  <h1>🏦 FinPulse</h1>
  <p><strong>Professional Wealth Management & Financial Tracking</strong></p>
  <p>Powered by AI • Built with React, TypeScript & OpenAI</p>
</div>

## ✨ Features

- 📊 **Wealth Dashboard** - Real-time portfolio visualization with interactive charts
- 📜 **General Ledger** - Complete transaction history and management
- 💳 **Entity Manager** - Multi-account support (Checking, Savings, Investment, Credit)
- 📑 **Fiduciary Reports** - Professional PDF report generation
- 🤖 **AI Insights** - OpenAI-powered financial analysis and recommendations
- ⚙️ **Settings** - Secure API key management

## 🔒 Privacy First

- All financial data stored locally in your browser
- No external servers or databases
- AI analysis uses anonymized summaries only
- Your API key never leaves your device

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ installed
- OpenAI API key (get one at [platform.openai.com](https://platform.openai.com/api-keys))

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Then open http://localhost:3000 in your browser.

### Configuration

1. Navigate to **Settings** in the app
2. Enter your OpenAI API key
3. Click **Save API Key**
4. Start using AI Insights!

## 📦 Tech Stack

- **Frontend:** React 19 + TypeScript
- **Build Tool:** Vite
- **Charts:** Recharts
- **PDF Generation:** jsPDF
- **AI:** OpenAI GPT-4
- **Styling:** Tailwind CSS

## 🎯 Usage

### Import Bank Statements

1. Click the **Import CSV** button
2. Upload your bank statement (CSV format)
3. Supported formats:
   - Zions Bank "Anytime Checking"
   - Raymond James Investment statements
   - Custom CSV (Date, Amount, Description)

### Generate AI Insights

1. Add accounts and transactions
2. Navigate to **AI Insights**
3. Click **Generate Insights**
4. Get personalized financial recommendations

### Export Reports

1. Go to **Fiduciary Reports**
2. Select date range
3. Choose accounts
4. Download PDF report

## 🛠️ Development

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 📝 Project Structure

```
FinPulse/
├── components/          # React components
│   ├── Dashboard.tsx
│   ├── Ledger.tsx
│   ├── AccountManager.tsx
│   ├── AiInsights.tsx
│   ├── Settings.tsx
│   └── ...
├── services/           # Business logic
│   ├── openaiService.ts
│   └── csvService.ts
├── types.ts           # TypeScript definitions
├── constants.ts       # App constants
└── App.tsx           # Main app component
```

## 🔐 Security Notes

- API keys stored in browser localStorage
- Consider using environment variables for production
- Never commit API keys to version control
- Clear browser data to remove all stored information

## 📄 License

Private - McArthur Trust

## 🤝 Support

For issues or questions, contact the development team.

---

**Built with ❤️ for professional wealth management**
