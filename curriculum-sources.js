/* Fieldwork independent primary-source observations. See each limits field. */
(function(root){"use strict";root.FieldCurriculumSources={
 "checkedOn": "2026-12-22",
 "paths": {
  "backend": {
   "case": {
    "kind": "company-case",
    "title": "Shopify’s move to a modular monolith",
    "actor": "Shopify Engineering",
    "url": "https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity",
    "publishedOn": "2019-02-21",
    "updatedOn": null,
    "problem": "Teams working in one Rails application had difficulty reasoning about how billing, catalog and other business areas depended on one another.",
    "approach": "Shopify reorganized by business domain, retained one codebase, and introduced explicit boundaries and CI feedback on cross-domain dependencies.",
    "reportedResult": "Shopify reports that it reorganized roughly 6,000 Ruby classes in one scripted change and added Wedge to surface rule violations in CI.",
    "limits": "This is a practitioner account, not a controlled productivity study. Shopify said isolation was still incomplete and noted a file-history drawback from the move.",
    "exercise": "In a toy Issue Tracker, sketch Issues and Notifications modules. Replace one direct cross-module data read with an explicit function and add one test that detects a boundary regression."
   },
   "role": {
    "kind": "program-announcement",
    "title": "Software Engineering Internship (2026 program description)",
    "employer": "Cloudflare",
    "url": "https://blog.cloudflare.com/cloudflare-1111-intern-program/",
    "publishedOn": "2025-09-22",
    "updatedOn": null,
    "status": "Historical program announcement; not a vacancy.",
    "location": null,
    "eligibility": null,
    "pay": null,
    "signal": "The announcement emphasized shipping a concrete deliverable and described a build exercise for the software engineering track.",
    "limits": "The program announcement does not establish an individual posting’s location, qualifications, pay or present availability."
   }
  },
  "fde": {
   "case": {
    "kind": "company-case",
    "title": "Airbus and United’s Skywise integration",
    "actor": "Airbus, United Airlines and Palantir",
    "url": "https://www.airbus.com/sites/g/files/jlcbta136/files/9fcf5de19a5eea2374106169ca3090d9_EN-Airbus-partners-with-United-to-manage-aircraft-data.pdf",
    "publishedOn": "2019-06-11",
    "updatedOn": null,
    "problem": "An airline needed maintenance and aircraft-operation data usable across organizational systems.",
    "approach": "Airbus and United agreed to connect to Skywise alongside United’s existing Palantir Foundry work.",
    "reportedResult": "Airbus reported the signed agreement and said United had started using Foundry in 2018. That is an adoption milestone, not a measured reliability gain.",
    "limits": "The release forecasts operational benefits but does not report measured maintenance improvements, implementation effort or proven causality.",
    "exercise": "On synthetic maintenance rows, map two suppliers’ identifier formats to one contract. Show what happens to duplicate, unknown and unmapped records before client acceptance."
   },
   "role": {
    "kind": "program-announcement",
    "title": "Forward Deployed Software Engineering Internship",
    "employer": "Palantir",
    "url": "https://blog.palantir.com/how-to-get-an-internship-at-palantir-392d731c84cc",
    "publishedOn": "2020-03-13",
    "updatedOn": null,
    "status": "Historical role description; not a posting.",
    "location": null,
    "eligibility": "The 2020 overview described these software engineering internships as aimed at students in the latter part of their studies.",
    "pay": null,
    "signal": "The distinction was direct collaboration with customer personnel, not an extra list of frameworks.",
    "limits": "A historical explanation cannot establish current degree, visa, location or pay rules."
   }
  },
  "ai": {
   "case": {
    "kind": "company-case",
    "title": "Netflix evaluates ranking changes in two stages",
    "actor": "Netflix Technology Blog",
    "url": "https://netflixtechblog.com/interleaving-in-online-experiments-at-netflix-a04ee392ec55",
    "publishedOn": "2017-11-29",
    "updatedOn": null,
    "problem": "As the ranking system improved, small wins on long-term outcomes took longer and larger A/B tests to detect.",
    "approach": "Netflix blended recommendations from competing rankers for a quick screening step, then ran standard A/B tests on promising candidates.",
    "reportedResult": "Netflix reports it could shortlist candidates in days and published an empirical comparison alongside an A/B test.",
    "limits": "Measured preference during a screen is not long-term impact; this is a recommendation experiment, not a general guarantee for AI, RAG, or small learner datasets.",
    "exercise": "Compare two rankers on an original synthetic set with a declared metric. Then show one example where a fast proxy favors a ranker whose manually checked relevance is worse."
   },
   "role": {
    "kind": "historical-profile",
    "title": "Software Engineer Intern, Workers AI project example",
    "employer": "Cloudflare",
    "url": "https://blog.cloudflare.com/2024-interns/",
    "publishedOn": "2024-08-19",
    "updatedOn": null,
    "status": "Historical intern project; not a vacancy.",
    "location": null,
    "eligibility": null,
    "pay": null,
    "signal": "Cloudflare described an intern implementing a threads API to carry prior messages into inference.",
    "limits": "Not an AI-specific title or a model-training role. The profile does not give recruiting criteria, pay, location or evaluation results for this intern."
   }
  },
  "data": {
   "case": {
    "kind": "project-history",
    "title": "Airflow’s path from Airbnb to Apache",
    "actor": "Apache Airflow project",
    "url": "https://airflow.apache.org/docs/apache-airflow/3.1.7/project.html",
    "publishedOn": null,
    "updatedOn": null,
    "problem": "A team running scheduled workflows needed a way to represent steps and their dependencies as one job graph.",
    "approach": "The Airflow project began at Airbnb and developed a framework to declare, schedule and monitor workflows; the project moved into Apache governance.",
    "reportedResult": "Apache’s project history dates the start at Airbnb to October 2014, Apache incubation to March 2016, and top-level-project status to January 2019.",
    "limits": "The page documents project governance and provenance, not Airbnb uptime, processing speed, dollars saved or a comparative benchmark.",
    "exercise": "Draw ingest, validate and publish as a dependency graph. Replay a failed validation and show exactly one publish record per batch, including a repeated run."
   },
   "role": {
    "kind": "posting-reference",
    "title": "Data Engineer Intern, Prime Video Sports",
    "employer": "Amazon",
    "url": "https://www.amazon.jobs/en/jobs/10619929/data-engineer-intern",
    "publishedOn": "2026-12-03",
    "updatedOn": null,
    "status": "Dated posting reference; current availability not assessed.",
    "location": "Tel Aviv-Yafo, Israel",
    "eligibility": "The post lists current enrollment in a related bachelor’s or master’s program, SQL, data modeling and ETL skills, and scripting among its qualifications.",
    "pay": null,
    "signal": "The team describes pipelines, data warehouse schemas and recurring quality checks, not only dashboards.",
    "limits": "This is a location-specific example, not a local recommendation or a complete eligibility check. Verify work authorization, every qualification and availability independently."
   }
  },
  "platform": {
   "case": {
    "kind": "documented-pattern",
    "title": "Cloudflare combines multi-service health checks",
    "actor": "Cloudflare",
    "url": "https://blog.cloudflare.com/load-balancing-monitor-groups-multi-service-health-checks-for-resilient/",
    "publishedOn": "2025-10-17",
    "updatedOn": null,
    "problem": "One passing probe may miss a failing dependency, while a noisy secondary probe can trigger unnecessary routing changes.",
    "approach": "Cloudflare describes critical checks, observational checks and aggregation across monitors and locations.",
    "reportedResult": "The release documented API availability for enterprise load balancing and gave a worked example where the endpoint stayed healthy despite a local failed vote.",
    "limits": "The worked example is illustrative, not evidence of a customer outage prevented or a measured availability gain.",
    "exercise": "On a synthetic health table, label each signal critical, voting or observation only. Predict endpoint health and write one condition for canceling a failed rollout."
   },
   "role": {
    "kind": "posting-reference",
    "title": "System Engineer Internship, ESC Managed Operations",
    "employer": "Amazon Web Services",
    "url": "https://atoz.amazon/en-us/jobs/job/10571718",
    "publishedOn": "2026-10-07",
    "updatedOn": null,
    "status": "Dated posting reference; current availability not assessed.",
    "location": "Madrid, Spain",
    "eligibility": "The post lists an EU nationality and residency requirement, relevant degree enrollment and graduation window, Linux/network troubleshooting, scripting and English fluency.",
    "pay": null,
    "signal": "The role includes reading health signals, investigating anomalies, documenting findings and supporting existing services.",
    "limits": "This is an employer-specific example, not a local opportunity or universal junior requirement."
   }
  },
  "security": {
   "case": {
    "kind": "company-case",
    "title": "Google’s adoption of BeyondCorp",
    "actor": "Google Security",
    "url": "https://security.googleblog.com/2019/06/how-google-adopted-beyondcorp.html",
    "publishedOn": "2019-06-27",
    "updatedOn": "2019-07-03",
    "problem": "Being on an office network alone could not indicate who should gain access when people work from different places and devices.",
    "approach": "Google based internal access decisions on identity and device context rather than location alone and rolled out the policy through stages.",
    "reportedResult": "Google reports putting most basics in place over several years and enabling employees to work securely from different networks.",
    "limits": "This internal retrospective gives no measured breach reduction and describes ongoing refinement. The July update added an author.",
    "exercise": "For a made-up team wiki, write a small identity×device permission matrix. Review default deny, record a guest denial and describe a recovery path for incorrectly blocked staff."
   },
   "role": {
    "kind": "historical-profile",
    "title": "Security Analytics Intern, access migration project example",
    "employer": "Cloudflare",
    "url": "https://blog.cloudflare.com/2024-interns/",
    "publishedOn": "2024-08-19",
    "updatedOn": null,
    "status": "Historical intern project; not a vacancy.",
    "location": null,
    "eligibility": null,
    "pay": null,
    "signal": "The profile describes aligning internal group rules and finding missing or duplicated access records during migration.",
    "limits": "This is an example of defensive access work, not a full hiring specification, threat-research task or offer."
   }
  },
  "embedded": {
   "case": {
    "kind": "company-case",
    "title": "NASA’s Ingenuity mission outlived its test plan",
    "actor": "NASA and Jet Propulsion Laboratory",
    "url": "https://www.nasa.gov/news-release/after-three-years-on-mars-nasas-ingenuity-helicopter-mission-ends/",
    "publishedOn": "2024-01-25",
    "updatedOn": null,
    "problem": "A civil science technology demonstration had to operate under tight power and environmental constraints on Mars.",
    "approach": "The team started with a limited demonstration and later adapted operations after cold-weather power interruptions affected the onboard computer.",
    "reportedResult": "NASA reports 72 flights compared with up to five originally planned; the mission ended after landing damage made further flight impossible.",
    "limits": "Flight count does not isolate a software contribution or establish reliability for other devices. This lesson is about test logs and resets, not flight design.",
    "exercise": "Use a synthetic sensor logger on paper or in a simulator. Compare a normal restart with low battery and write a trace showing when a stale reading must not be used."
   },
   "role": {
    "kind": "historical-profile",
    "title": "Mars 2020 Systems Engineering Testbed Intern",
    "employer": "NASA Jet Propulsion Laboratory",
    "url": "https://www.jpl.nasa.gov/edu/news/intern-turns-head-on-nasas-next-mars-rover/",
    "publishedOn": "2020-01-09",
    "updatedOn": null,
    "status": "Historical intern profile; not a vacancy.",
    "location": null,
    "eligibility": null,
    "pay": null,
    "signal": "The profile describes checking procedures in a simulator, testing a rover engineering model and logging differences between expected and observed behavior.",
    "limits": "The featured intern’s electrical engineering studies are biography, not a declared degree, citizenship or work-authorization rule."
   }
  }
 }
};root.FieldCurriculumSources.handoffReadings={"backend": {"title": "Twenty pull requests", "url": "https://github.com/twentyhq/twenty/pulls", "kind": "Maintainer review queue", "prompt": "Open one public change and identify the problem, what changed, and what would count as evidence that it worked. A live queue changes over time."}, "fde": {"title": "Stripe webhook documentation", "url": "https://docs.stripe.com/webhooks", "kind": "Vendor technical manual", "prompt": "Trace the difference between delivery and business processing. Keep your example synthetic; you do not need a Stripe account."}, "ai": {"title": "Hamel Husain: “It’s Hard to Eval” Is a Product Smell", "url": "https://hamel.dev/blog/posts/eval-smell/index.html", "kind": "Author practitioner essay", "prompt": "Pick an output that is hard to verify. Name the smallest supporting artifact that would let a reviewer check it. This is one practitioner’s argument, not a universal benchmark."}, "data": {"title": "DataTalksClub Data Engineering Zoomcamp", "url": "https://github.com/DataTalksClub/data-engineering-zoomcamp", "kind": "Maintainer course repository", "prompt": "Use the module index to find ingestion or transformations. Describe the input grain and output contract before considering the tool. No sign-up or cloud account is needed for the Fieldwork exercise."}, "platform": {"title": "Google SRE Workbook: Incident Response", "url": "https://sre.google/workbook/incident-response/", "kind": "Publisher case and operational guidance", "prompt": "Identify a decision, the role that owned it, and the evidence needed before declaring recovery. Use a fictional incident in your notes."}, "security": {"title": "OWASP Application Security Verification Standard", "url": "https://asvs.owasp.org/", "kind": "Standards publisher", "prompt": "Choose one requirement you can verify in an app you own. Write the expected authorized behavior and the design control; do not test third-party systems."}, "embedded": {"title": "Zephyr Blinky sample", "url": "https://docs.zephyrproject.org/latest/samples/basic/blinky/README.html", "kind": "Maintainer sample", "prompt": "Identify what configures the LED and how to recognize the expected transition. A paper timing trace is fine; the vendor example itself has separate board requirements."}};})(typeof window==="object"?window:globalThis);
