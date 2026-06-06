// Resume / experience data powering the About page.
//
// Structure: a company groups one or more positions (roles held there). Each
// position can optionally split its highlights into labelled groups — useful
// for separating work by team (e.g. GitHub) or by client engagement for
// agency/contract work (e.g. Andela).
//
// To update your resume, edit the entries below and commit — the About page
// regenerates automatically. Dates are free-form strings (e.g. "Jun 2024").
// Leave a position's `endDate` undefined (or "Present") for a current role.

export interface ResumeGroup {
  label: string;
  dateRange?: string;
  highlights: string[];
}

export interface ResumePosition {
  role: string;
  employmentType?: string;
  location?: string;
  startDate: string;
  endDate?: string;
  description?: string;
  highlights?: string[];
  groups?: ResumeGroup[];
}

export interface ResumeCompany {
  company: string;
  companyUrl?: string;
  location?: string;
  description?: string;
  positions: ResumePosition[];
}

export const INTRO = {
  heading: "About me",
  body: "Hi! My name is Emmanuel Chigbo — I love learning and building software. I am a Software Engineer at GitHub, where I enjoy solving problems across a wide range of technologies. I thrive in collaborative environments alongside teammates who care deeply about the work.",
};

export const EXPERIENCE: ResumeCompany[] = [
  {
    company: "GitHub",
    companyUrl: "https://github.com",
    location: "San Francisco, CA, United States",
    description:
      "GitHub is a developer platform for building, shipping and maintaining software.",
    positions: [
      {
        role: "Software Engineer",
        employmentType: "Full-time",
        location: "Chicago, IL, United States · Remote",
        startDate: "Jun 2025",
        endDate: "Present",
        groups: [
          {
            label: "Copilot Metrics",
            highlights: [
              "Added pull-request metrics to the Copilot Metrics API, giving organization admins visibility into PRs created, reviewed and merged by both engineers and the Copilot agent.",
              "Built and launched Copilot Code Review metrics, surfacing AI-reviewed PR counts and median time-to-merge for customers.",
              "Defined an availability SLO with paging alerts and instrumented the metrics dashboard, closing a gap that had let an outage go undetected.",
            ],
          },
          {
            label: "Billing",
            highlights: [
              "Led a two-year, zero-impact migration off a legacy billing service — cutting billing storage 90% (43TB → 2TB), reclaiming 800+ CPU cores and 360GB of memory, and removing 65K lines of code.",
              "Re-architected the usage-metering pipeline to reuse shared monthly aggregations, reducing API throttling errors across the billing platform by 45% and daily database cost by 8%.",
              "Removed daily usage aggregations that drove 30% of database cost while serving under 1% of requests, cutting that spend by 30%.",
            ],
          },
        ],
      },
      {
        role: "Software Engineer",
        employmentType: "Full-time",
        location: "Toronto, ON, Canada · Remote",
        startDate: "Jun 2023",
        endDate: "Jun 2025",
        highlights: [
          "Led a team to clean up and restructure several CosmosDB data models, improving efficiency and significantly reducing total infrastructure cost.",
          "Built tooling and a metrics system for setting up monitors on our CosmosDB resource consumption.",
          "Led a team to build tools for migrating customers from our legacy billing service to a new one at scale, with minimal disruption to their billing experience.",
          "Partnered with product teams to integrate Codespaces with the billing platform API, ensuring accurate usage billing.",
        ],
      },
    ],
  },
  {
    company: "Andela",
    companyUrl: "https://andela.com",
    location: "New York, NY, United States",
    description:
      "Andela is a software-engineering outsourcing company; I worked as an embedded contractor on its clients' engineering teams.",
    positions: [
      {
        role: "Senior Software Engineer",
        employmentType: "Full-time / Contract",
        location: "Lagos, Nigeria · Hybrid",
        startDate: "Oct 2019",
        endDate: "Jun 2023",
        groups: [
          {
            label: "GitHub",
            dateRange: "Oct 2019 - Jun 2023",
            highlights: [
              "Led the team to implement billing for GitHub Copilot for Business as a usage-based, metered product, generating over $100 million in its first year.",
              "Built an emission pipeline that streams customers' metered usage to Azure for billing.",
              "Launched billing for new GitHub Actions runners and enabled customers to pull usage reports for these SKUs.",
              "Worked on the Growth team running A/B experiments and shipping features to improve user experience and increase customer signups.",
            ],
          },
        ],
      },
      {
        role: "Software Engineer",
        employmentType: "Full-time",
        location: "Lagos, Nigeria · Hybrid",
        startDate: "Oct 2015",
        endDate: "Sep 2019",
        groups: [
          {
            label: "Fundera",
            dateRange: "Aug 2019 - Oct 2019",
            highlights: [
              "Shipped a financial marketing publications product and mentored the team's junior engineers.",
            ],
          },
          {
            label: "Hingeto",
            dateRange: "Jan 2017 - Mar 2019",
            highlights: [
              "Built and launched a dropship Shopify app empowering ~20,000 Shopify stores, brands and influencers to sell with zero inventory risk.",
              "Built the admin interface for managing the application and its users.",
            ],
          },
          {
            label: "Daybear",
            dateRange: "Aug 2016 - Dec 2016",
            highlights: [
              "Designed and implemented a web platform connecting parents to the best-fitting childcare homes in their neighbourhood.",
            ],
          },
          {
            label: "Andela",
            dateRange: "Oct 2015 - Jul 2016",
            highlights: [
              "Helped build an internal application and placement tool used to select and assign developers to new client projects.",
            ],
          },
        ],
      },
    ],
  },
  {
    company: "Headliner",
    location: "San Francisco, CA, United States",
    description:
      "Headliner (formerly Agoratix) is an event-ticketing service for buying, selling and bidding on tickets.",
    positions: [
      {
        role: "Contract Software Engineer",
        employmentType: "Contract · Part-time",
        location: "Lagos, Nigeria · Remote",
        startDate: "Jan 2018",
        endDate: "Dec 2019",
        highlights: [
          "Integrated Apple Pay and Venmo payment options.",
          "Built reverse-bidding functionality, letting users set upper and lower bid boundaries.",
        ],
      },
    ],
  },
];

export const SKILLS: string[] = [
  "Go",
  "Ruby on Rails",
  "Scala",
  "JavaScript",
  "React",
  "SQL",
  "KQL",
  "Apache Spark",
  "Azure Cosmos DB",
  "Azure Data Explorer",
  "Kubernetes",
  "Docker",
  "Terraform",
  "Test-Driven Development",
  "CI/CD",
];

export const EDUCATION: ResumeCompany[] = [
  {
    company: "University of Nigeria, Nsukka",
    positions: [
      {
        role: "BSc, Computer Science",
        startDate: "Sep 2009",
        endDate: "Jun 2013",
      },
    ],
  },
];
