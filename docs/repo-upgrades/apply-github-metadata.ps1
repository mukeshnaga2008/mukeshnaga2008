# Project Ascension — Apply GitHub Topics & Descriptions
# Review carefully and run only after approving remote updates.

$repos = @(
  @{ name = "CARETRACE"; desc = "Elderly Care & Medication Continuity Network (Next.js 15, Supabase RLS, Vitest, Docker)"; topics = @("nextjs","typescript","supabase","healthcare-ai","clinical-decision-support","vitest","docker") },
  @{ name = "fermentguard"; desc = "AI-driven biotechnology intelligence platform for ethanol-tolerant Saccharomyces cerevisiae target discovery"; topics = @("bioinformatics","biotechnology","transcriptomics","saccharomyces-cerevisiae","threejs","typescript","python","vitest") },
  @{ name = "nadiguard"; desc = "Offline-first maternal postpartum haemorrhage (PPH) early-warning and clinical decision-support PWA"; topics = @("healthcare-ai","clinical-decision-support","pwa","typescript","react","machine-learning","offline-first") },
  @{ name = "BioMirror-AI"; desc = "Personal AI Health Simulation Twin for predictive preventive healthcare (React 19 + Three.js + Python)"; topics = @("digital-twin","healthcare-ai","python","typescript","react","threejs","preventive-healthcare") },
  @{ name = "stressmatch-bio-2.0"; desc = "Soil-to-profit intelligence and microbial-resilience decision-support platform for stressed soils"; topics = @("computational-biology","agritech","microbiome","typescript","react","supabase","decision-support") },
  @{ name = "shell2clear"; desc = "Industrial biotechnology command center for chitin recovery and textile wastewater remediation"; topics = @("bioprocess-engineering","digital-twin","threejs","circular-economy","typescript","react") },
  @{ name = "bionode26"; desc = "BIONODE '26 hackathon management, evaluation, and live stage display platform (Next.js + SQLite)"; topics = @("nextjs","typescript","sqlite","hackathon-platform","tailwindcss","framer-motion") },
  @{ name = "shell-to-solution-biorefinery"; desc = "Interactive 3D Three.js digital twin for a circular crustacean-shell-to-chitosan biorefinery"; topics = @("threejs","webgl","digital-twin","biorefinery","javascript","wastewater-treatment") },
  @{ name = "cinematic-movie-studio"; desc = "Browser-based widescreen cinematic promo sequencer and video exporter (React + Vite)"; topics = @("react","vite","web-audio","motion-graphics","javascript") },
  @{ name = "healthmesh-smart-healthcare-resilience"; desc = "IoT-enabled smart healthcare infrastructure monitoring and digital twin architecture blueprint"; topics = @("healthcare-infrastructure","iot","digital-twin","system-architecture","emergency-response") },
  @{ name = "bionode26-countdown"; desc = "BIONODE '26 — National Level Hackathon Cinematic Countdown Timer"; topics = @("html5","css3","javascript","countdown-timer","hackathon") },
  @{ name = "Data-Cleaning-Reporting-Automation"; desc = "Interactive HTML/JS data cleaning, validation, and automated reporting workflow demonstration"; topics = @("data-cleaning","reporting-automation","data-analytics","html5","javascript") },
  @{ name = "Predictive-Analytics-Using-Historical-Data"; desc = "Interactive historical trend forecasting and predictive analytics dashboard prototype"; topics = @("predictive-analytics","forecasting","data-science","html5","dashboard") },
  @{ name = "customer-segmentation-dashboard"; desc = "Customer segmentation and cohort analytics interactive HTML dashboard"; topics = @("customer-segmentation","data-analytics","visualization","dashboard","html5") },
  @{ name = "sales-revenue-analysis-dashboard"; desc = "Sales and revenue performance analytics interactive HTML dashboard"; topics = @("sales-analytics","revenue-dashboard","data-visualization","html5") }
)

foreach ($r in $repos) {
  Write-Host "Updating $($r.name)..." -ForegroundColor Cyan
  gh repo edit "mukeshnaga2008/$($r.name)" --description $r.desc
  $topicArgs = @()
  foreach ($t in $r.topics) { $topicArgs += "--add-topic"; $topicArgs += $t }
  gh repo edit "mukeshnaga2008/$($r.name)" @topicArgs
}
Write-Host "Metadata and topic updates completed." -ForegroundColor Green
