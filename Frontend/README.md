# Virtual Tracker

A comprehensive time tracking and productivity management platform built with Next.js, designed to help remote teams monitor work hours, track productivity, and manage projects efficiently.

## 🚀 Features

### 📊 Dashboard & Analytics
- **Real-time Statistics**: Track total hours, active members, productivity rates, and completed tasks
- **Activity Monitoring**: Live view of team member status and current projects
- **Interactive Widgets**: Customizable dashboard with drag-and-drop functionality
- **Dark/Light Theme**: Full theme support with smooth transitions

### ⏰ Time Tracking
- **Automatic Time Tracking**: Monitor work hours across different projects and applications
- **Manual Time Entry**: Add or edit time entries manually
- **Screenshots & Activity**: Capture screenshots and track application usage
- **URL Monitoring**: Keep track of websites visited during work hours

### 👥 Team Management
- **Member Management**: Add, edit, and manage team members
- **Team Organization**: Create and manage teams for better collaboration
- **Role-based Access**: Different permission levels for members and admins
- **Work Time Limits**: Set and monitor work time restrictions

### 📁 Project Management
- **Project Overview**: Comprehensive view of all projects and their status
- **Task Management**: Create, assign, and track tasks within projects
- **Client Management**: Manage client information and billing details
- **Time Off Requests**: Handle vacation and leave requests

### 💰 Financial Management
- **Payment Processing**: Create and manage payments for team members
- **Expense Tracking**: Monitor and categorize business expenses
- **Invoice Generation**: Create professional invoices for clients
- **Billing Overview**: Track revenue and costs in real-time

### 📈 Reporting
- **Time & Activity Reports**: Detailed reports on time spent and productivity
- **Daily/Weekly Summaries**: Quick insights into team performance
- **Custom Reports**: Generate reports tailored to your needs
- **Export Capabilities**: Download reports in various formats

### ⚙️ Settings & Configuration
- **Organization Settings**: Configure company-wide preferences
- **Member Settings**: Manage individual member profiles and permissions
- **Schedule Management**: Set up work schedules and availability
- **Integration Settings**: Connect with third-party tools and services
- **Billing & Payments**: Manage subscription and payment methods

## 🛠️ Tech Stack

- **Frontend**: Next.js 16.2.0, React 19.2.4
- **Styling**: Tailwind CSS 4.2.0, Radix UI Components
- **State Management**: React Hooks, Context API
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Forms**: React Hook Form with Zod validation
- **Date Handling**: date-fns
- **Development**: TypeScript 5.7.3

## 📦 Installation

### Prerequisites
- Node.js 18+ 
- npm, yarn, pnpm, or bun

### Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/Virtual-Tracker-Test.git
   cd Virtual-Tracker-Test
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   # or
   bun install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   # or
   bun dev
   ```

4. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000) to see the application.

## 🏗️ Project Structure

```
Virtual-Tracker-Test/
├── app/                          # Next.js app router
│   ├── layout.tsx               # Root layout with theme provider
│   ├── page.tsx                 # Main application page
│   └── people/members/          # Member detail pages
├── components/                   # React components
│   ├── dashboard/               # Dashboard-related components
│   │   ├── command-center/      # Command center interface
│   │   ├── dashboard-container/ # Main dashboard container
│   │   ├── dnd/                 # Drag-and-drop functionality
│   │   └── widgets/             # Dashboard widgets
│   ├── Projects/                # Project management components
│   ├── activity/                # Activity tracking components
│   ├── financial/               # Financial management components
│   ├── people/                  # People management components
│   ├── reports/                 # Reporting components
│   └── settings/                # Settings components
├── hooks/                       # Custom React hooks
├── lib/                         # Utility functions
├── public/                      # Static assets
└── styles/                      # Global styles
```

## 🎯 Core Components

### Dashboard
- **Command Center**: Central hub for navigation and quick actions
- **Widgets**: Modular components for displaying key metrics
- **Activity Feed**: Real-time updates on team activities

### Time Tracking
- **Screenshots Component**: Automated screenshot capture and display
- **Apps Tracker**: Monitor application usage during work hours
- **URL Tracker**: Keep track of visited websites

### Project Management
- **Project Overview**: High-level view of all projects
- **Task Management**: Detailed task tracking and assignment
- **Client Management**: Client information and project association

### Financial Management
- **Payment Creation**: Generate payments for team members
- **Expense Tracking**: Monitor business expenses
- **Invoice Generation**: Create client invoices

## 🎨 UI/UX Features

- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- **Dark Mode**: Complete dark theme support with smooth transitions
- **Interactive Elements**: Hover effects, animations, and micro-interactions
- **Accessibility**: Built with accessibility in mind using ARIA labels
- **Modern UI**: Clean, professional interface using Tailwind CSS

## 🔧 Configuration

### Environment Variables
Create a `.env.local` file in the root directory:

```env
# Add your environment variables here
```

### Customization
- **Theme**: Customize colors and appearance in `components/theme-context.tsx`
- **Layout**: Modify the main layout in `app/layout.tsx`
- **Sidebar**: Adjust navigation in `components/sidebar.tsx`

## 🚀 Deployment

### Build for Production
```bash
npm run build
npm start
```

### Deploy to Other Platforms
The application can be deployed to any platform that supports Next.js applications.

### Popular Deployment Options

#### Netlify
```bash
npm install -g netlify-cli
netlify deploy --prod
```

#### Railway
```bash
# Install Railway CLI
npm install -g @railway/cli
railway login
railway up
```

#### DigitalOcean App Platform
```bash
# Install doctl
npm install -g doctl
doctl apps create --spec .do/app.yaml
```

#### Traditional VPS/Server
```bash
npm run build
npm start
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

If you encounter any issues or have questions, please:

1. Check the [Issues](https://github.com/your-username/Virtual-Tracker-Test/issues) page
2. Create a new issue with detailed information
3. Join our community discussions

## 🔄 Updates

The project is actively maintained with regular updates and new features. Check the [Releases](https://github.com/your-username/Virtual-Tracker-Test/releases) page for the latest versions.

---

**Built with ❤️ using Next.js and modern web technologies**
