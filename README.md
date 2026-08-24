# ZenithAI 🚀

<div align="center">

### AI-assisted resume building, designed around your career.

Create, customize, improve, and export professional resumes with a modern
browser-based resume builder.

</div>

---

## ✨ About ZenithAI

**ZenithAI** is an AI-assisted resume builder designed to help job seekers
turn their experience into a clear, polished, and professional resume.

The goal is to make resume creation less frustrating by combining:

- A structured resume editor
- Professional templates
- Real-time preview
- Customizable styling
- AI-assisted content improvement
- ATS-conscious formatting
- PDF export
- Responsive editing
- Light and dark themes

Instead of starting with a blank document and manually fighting with
formatting, ZenithAI gives you a structured environment where you can focus
on your experience and let the builder handle the presentation.

### Why the name "ZenithAI"?

The word **zenith** refers to the highest point reached by a celestial body.

For ZenithAI, it represents the idea of reaching the **peak of your career**.

The product is built around a simple idea:

> **Your experience deserves to be presented at its best.**

---

# 🎯 What ZenithAI Is Trying to Solve

Creating a good resume often involves several separate problems:

1. Writing professional descriptions.
2. Deciding what information to include.
3. Organizing experience and projects.
4. Making the document visually consistent.
5. Keeping the resume readable for ATS systems.
6. Maintaining proper spacing and page structure.
7. Exporting the final result without breaking the layout.
8. Rewriting the same content repeatedly for different applications.

ZenithAI brings these tasks together into one workflow.

The editor handles the structure and presentation while AI-assisted features
can help improve the actual content.

---

# ✨ Features

## 🤖 AI-Assisted Resume Improvement

ZenithAI can assist with improving different parts of a resume instead of
requiring users to manually rewrite everything.

AI assistance can be used for areas such as:

- Professional summaries
- Work experience
- Projects
- Achievements
- Strengths
- Skills
- Other resume sections

The purpose of the AI features is not to replace the user's experience.

Instead, they help turn existing information into clearer, stronger,
and more professional resume content.

Users remain responsible for reviewing AI-generated suggestions before using
them in a final application.

---

## 📝 Structured Resume Editor

Resume information is organized into structured sections rather than being
treated as one large document.

Depending on the resume configuration, users can work with sections such as:

- Personal Details
- Summary
- Experience
- Projects
- Education
- Certifications
- Achievements
- Skills
- Strengths
- Custom sections

This makes it easier to edit individual parts of a resume without manually
reformatting the entire document.

---

## 👀 Real-Time Preview

The builder provides a live preview while the resume is being edited.

Changes to content and styling can be reflected immediately, allowing users
to see how their resume is taking shape without repeatedly exporting files.

The preview is designed around the actual document structure rather than
simply displaying a static screenshot.

---

## 🎨 Resume Customization

ZenithAI is designed to provide control over the visual presentation of a
resume.

Depending on the selected template and available controls, users can
customize things such as:

- Colors
- Fonts
- Font sizes
- Spacing
- Margins
- Columns
- Section order
- Section visibility
- Individual section styling

The goal is to allow users to start with a template without being locked
into its original appearance.

---

## 📄 PDF Export

Completed resumes can be exported as PDF documents.

The export workflow is designed to preserve the structure and appearance
of the resume created inside the builder.

PDF output is intended to provide a professional document that can be used
for:

- Job applications
- Recruiter communication
- Email applications
- Career portals
- Personal portfolios

---

## 📋 ATS-Conscious Resume Design

ZenithAI is designed with Applicant Tracking Systems (ATS) in mind.

The builder focuses on maintaining:

- Real selectable text
- Clear section structure
- Consistent typography
- Readable document hierarchy
- Professional formatting

ATS compatibility can vary depending on the employer's software and
application process, so no resume builder can guarantee acceptance by every
ATS.

ZenithAI aims to make the generated documents as readable and structured as
reasonably possible.

---

## 🧩 Resume Templates

ZenithAI includes multiple starting templates designed for different
professional situations.

Templates can provide different combinations of:

- Single-column layouts
- Two-column layouts
- Different typography
- Different visual hierarchies
- Different section arrangements
- Different styling approaches

Templates are intended as starting points rather than permanent designs.

Users can customize their resume after selecting a template.

---

## 🌗 Light and Dark Mode

The ZenithAI interface supports both:

- Light mode
- Dark mode

The theme system is designed to keep the editor comfortable during both
daytime and low-light use.

The actual resume document remains focused on professional document
presentation regardless of the application theme.

---

## 📱 Responsive Interface

The application is designed to work across different screen sizes.

Desktop users can take advantage of the larger editing workspace while
smaller screens provide access to the core editing experience.

Responsive behavior is especially important for reviewing or making quick
changes to resume content from mobile devices.

---

## ⚡ Modern User Experience

ZenithAI uses modern interface patterns to make the editing workflow feel
more like a dedicated application than a traditional form.

The interface includes:

- Animated transitions
- Interactive controls
- Live editing
- Structured inspector controls
- Responsive navigation
- Theme switching
- Visual feedback
- Section-based editing

The goal is to keep the interface powerful without making it overwhelming.

---

# 🛠️ Technology Stack

ZenithAI is built using modern web technologies.

## Framework

**Next.js**

The application uses Next.js with the App Router for routing, rendering,
metadata, and the overall application structure.

Website:

https://nextjs.org/

---

## Language

**TypeScript**

TypeScript is used throughout the application to provide stronger type
safety and better developer tooling.

Website:

https://www.typescriptlang.org/

---

## UI and Styling

**Tailwind CSS**

Tailwind CSS is used for styling the application and creating responsive
interfaces.

Website:

https://tailwindcss.com/

---

## UI Components

**shadcn/ui**

Reusable UI patterns and components are built using shadcn/ui conventions.

Website:

https://ui.shadcn.com/

---

## Icons

**Lucide React**

Lucide provides the interface icons used throughout the application.

Website:

https://lucide.dev/

---

## Animation

**Framer Motion**

Animations and transitions are implemented using Framer Motion.

Website:

https://motion.dev/

---

## State Management

**Zustand**

Zustand is used for application state where shared state is required across
the builder interface.

Repository:

https://github.com/pmndrs/zustand

---

## Forms

**React Hook Form**

Form handling is used for structured editing workflows where appropriate.

Website:

https://react-hook-form.com/

---

# 🏗️ Application Architecture

The project is organized around several major areas.

```text
AI-Resume-Builder/
│
├── app/
│   ├── builder/
│   ├── templates/
│   ├── privacy/
│   ├── terms/
│   └── cookies/
│
├── components/
│   ├── builder/
│   │   ├── inspector/
│   │   └── ...
│   │
│   ├── home/
│   ├── shared/
│   └── ui/
│
├── hooks/
│
├── lib/
│   ├── schema/
│   ├── richtext/
│   ├── seo/
│   └── ...
│
├── public/
│
├── package.json
├── tsconfig.json
├── next.config.*
└── README.md