window.localVault = {
header: {
name: '',
contactHtml: '',
},
dates: {
experience: [],
projects: [],
education: [],
},
educationLabels: [],
projectLinks: [],
companyToToken: {},
tokenToCompany: {},
universityToToken: {},
tokenToUniversity: {},
locationToToken: {},
tokenToLocation: {},
};

// =========================================================================
// 4. MARKDOWN PARSER, REDACTOR, RECONSTRUCTOR & HTML RENDERER
// =========================================================================
function escapeHtml(str) {
return String(str || '')
.replace(/&/g, '&amp;')
.replace(/</g, '&lt;')
.replace(/>/g, '&gt;')
.replace(/"/g, '&quot;')
.replace(/'/g, '&#39;');
}

function escapeRegex(str) {
return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parseResumeMarkdown(mdText) {
const lines = String(mdText || '').replace(/\r\n/g, '\n').split('\n');
const parsed = {
name: '',
contactHtml: '',
summary: '',
experience: [],
projects: [],
education: [],
skills: Object.create(null),
};

let i = 0;
const summaryLines = [];

// Extract top # **Name**
while (i < lines.length) {
const trimmed = lines[i].trim();
if (!trimmed) {
i++;
continue;
}
if (trimmed.startsWith('# ') && !trimmed.startsWith('## ')) {
parsed.name = trimmed.replace(/^#\s+/, '').replace(/^\*\*|\*\*$/g, '').trim();
i++;
}
break;
}

// Extract <p class="contact">...</p> if present
while (i < lines.length && !lines[i].trim()) {
i++;
}
if (i < lines.length && /^<p\s+class=["']contact["']\s*>/i.test(lines[i].trim())) {
const contactBlock = [];
while (i < lines.length) {
contactBlock.push(lines[i]);
if (/<\/p>/i.test(lines[i])) {
i++;
break;
}
i++;
}
parsed.contactHtml = contactBlock.join('\n').trim();
}

// Collect unheaded summary lines until first ## section
while (i < lines.length) {
const trimmed = lines[i].trim();
if (trimmed.startsWith('## ')) {
break;
}
if (trimmed) {
summaryLines.push(trimmed);
}
i++;
}
parsed.summary = summaryLines.join(' ').trim();

// Parse sections: ## Experience, ## Projects, ## Education, and ## Skills
let currentSection = '';
let currentExp = null;
let currentProj = null;

for (; i < lines.length; i++) {
const rawLine = lines[i];
const trimmed = rawLine.trim();
if (!trimmed) continue;

if (trimmed.startsWith('## ')) {
const heading = trimmed.replace(/^##\s+/, '').toLowerCase();
if (heading.includes('experience')) {
currentSection = 'experience';
} else if (heading.includes('project')) {
currentSection = 'projects';
} else if (heading.includes('education')) {
currentSection = 'education';
} else if (heading.includes('skill')) {
currentSection = 'skills';
} else {
currentSection = heading;
}
currentExp = null;
currentProj = null;
continue;
}

if (currentSection === 'experience') {
if (trimmed.startsWith('### ')) {
const headerBody = trimmed.replace(/^###\s+/, '');
const parts = headerBody.split('|').map((p) => p.trim());
const role = (parts[0] || '').replace(/^\*\*|\*\*$/g, '').trim();
const companyLocRaw = (parts[1] || '').replace(/^\*\*|\*\*$/g, '').trim();
const dates = (parts[2] || '').replace(/^\*|\*$/g, '').trim();

let company = companyLocRaw;
let location = '';
const commaIdx = companyLocRaw.indexOf(',');
if (commaIdx !== -1) {
company = companyLocRaw.slice(0, commaIdx).trim();
location = companyLocRaw.slice(commaIdx + 1).trim();
}

currentExp = {
role,
company,
location,
dates,
bullets: [],
};
parsed.experience.push(currentExp);
} else if (/^[-*]\s+/.test(trimmed) && currentExp) {
currentExp.bullets.push(trimmed.replace(/^[-*]\s+/, '').trim());
}
} else if (currentSection === 'projects') {
if (trimmed.startsWith('### ')) {
const headerBody = trimmed.replace(/^###\s+/, '');
const parts = headerBody.split('|').map((p) => p.trim());
const titlePart = parts[0] || '';
const dates = (parts[1] || '').replace(/^\*|\*$/g, '').trim();

let name = titlePart;
let link = '';
const linkMatch = titlePart.match(/^\[(?:\*\*)?(.+?)(?:\*\*)?\]\((.+?)\)$/);
if (linkMatch) {
name = linkMatch[1].trim();
link = linkMatch[2].trim();
} else {
name = titlePart.replace(/^\*\*|\*\*$/g, '').trim();
}

currentProj = {
name,
link,
dates,
bullets: [],
};
parsed.projects.push(currentProj);
} else if (/^[-*]\s+/.test(trimmed) && currentProj) {
currentProj.bullets.push(trimmed.replace(/^[-*]\s+/, '').trim());
}
} else if (currentSection === 'education') {
if (/^[-*]\s+/.test(trimmed)) {
const eduLine = trimmed.replace(/^[-*]\s+/, '');
const parts = eduLine.split('|').map((p) => p.trim());
const degree = (parts[0] || '').replace(/^\*\*|\*\*$/g, '').trim();
const uniLocRaw = (parts[1] || '').trim();
const dates = (parts[2] || '')
.replace(/\\+$/, '')
.replace(/^\*|\*$/g, '')
.trim();

let university = uniLocRaw;
let location = '';
const commaIdx = uniLocRaw.indexOf(',');
if (commaIdx !== -1) {
university = uniLocRaw.slice(0, commaIdx).trim();
location = uniLocRaw.slice(commaIdx + 1).trim();
}

parsed.education.push({
degree,
university,
location,
dates,
gpaLabel: 'GPA',
gpa: '',
});
} else if (/^(Score or GPA|GPA|Score)\s*:/i.test(trimmed) && parsed.education.length > 0) {
const match = trimmed.match(/^(Score or GPA|GPA|Score)\s*:\s*(.+)$/i);
if (match) {
const lastEdu = parsed.education[parsed.education.length - 1];
lastEdu.gpaLabel = match[1].trim();
lastEdu.gpa = match[2].trim();
}
}
} else if (currentSection === 'skills' && /^[-*]\s+/.test(trimmed)) {
const skillLine = trimmed.replace(/^[-*]\s+/, '');
const separatorIndex = skillLine.indexOf(':');
if (separatorIndex !== -1) {
const category = skillLine.slice(0, separatorIndex).trim();
const categorySkills = skillLine.slice(separatorIndex + 1)
  .split(',')
  .map((skill) => skill.trim())
  .filter(Boolean);
if (category) {
parsed.skills[category] = [...(parsed.skills[category] || []), ...categorySkills];
}
}
}
}

return parsed;
}

function redactResumeObject(parsedResume) {
window.localVault = {
header: {
name: parsedResume.name || '',
contactHtml: parsedResume.contactHtml || '',
},
dates: {
experience: [],
projects: [],
education: [],
},
educationLabels: [],
projectLinks: [],
companyToToken: {},
tokenToCompany: {},
universityToToken: {},
tokenToUniversity: {},
locationToToken: {},
tokenToLocation: {},
};

let companyCount = 0;
let universityCount = 0;
let locationCount = 0;

function getCompanyToken(company) {
const key = String(company || '').trim();
if (!key) return '';
if (!window.localVault.companyToToken[key]) {
companyCount++;
const token = `[REDACTED_COMPANY_${companyCount}]`;
window.localVault.companyToToken[key] = token;
window.localVault.tokenToCompany[token] = key;
}
return window.localVault.companyToToken[key];
}

function getUniversityToken(uni) {
const key = String(uni || '').trim();
if (!key) return '';
if (!window.localVault.universityToToken[key]) {
universityCount++;
const token = `[REDACTED_UNIVERSITY_${universityCount}]`;
window.localVault.universityToToken[key] = token;
window.localVault.tokenToUniversity[token] = key;
}
return window.localVault.universityToToken[key];
}

function getLocationToken(loc) {
const key = String(loc || '').trim();
if (!key) return '';
if (!window.localVault.locationToToken[key]) {
locationCount++;
const token = `[REDACTED_LOCATION_${locationCount}]`;
window.localVault.locationToToken[key] = token;
window.localVault.tokenToLocation[token] = key;
}
return window.localVault.locationToToken[key];
}

// Scrub explicit PII strings from free-text summary/bullets if they appear
const sensitiveStrings = [];
if (parsedResume.name) sensitiveStrings.push(parsedResume.name);
Object.keys(window.localVault.companyToToken).forEach((c) => sensitiveStrings.push(c));

const redactFreeText = (text) => {
let out = String(text || '');
Object.entries(window.localVault.companyToToken).forEach(([orig, tok]) => {
if (orig) out = out.replace(new RegExp(escapeRegex(orig), 'gi'), tok);
});
Object.entries(window.localVault.universityToToken).forEach(([orig, tok]) => {
if (orig) out = out.replace(new RegExp(escapeRegex(orig), 'gi'), tok);
});
Object.entries(window.localVault.locationToToken).forEach(([orig, tok]) => {
if (orig) out = out.replace(new RegExp(escapeRegex(orig), 'gi'), tok);
});
if (parsedResume.name) {
out = out.replace(new RegExp(escapeRegex(parsedResume.name), 'gi'), '[REDACTED_NAME]');
}
return out;
};

// Pre-populate tokens for companies, universities, and locations
const redactedExperience = parsedResume.experience.map((exp, idx) => {
window.localVault.dates.experience[idx] = exp.dates || '';
const companyToken = getCompanyToken(exp.company);
const locationToken = getLocationToken(exp.location);
return {
role: exp.role,
company: companyToken,
location: locationToken,
bullets: exp.bullets.slice(),
};
});

const redactedProjects = parsedResume.projects.map((proj, idx) => {
window.localVault.dates.projects[idx] = proj.dates || '';
window.localVault.projectLinks[idx] = proj.link || '';
return {
name: proj.name,
bullets: proj.bullets.slice(),
};
});

const redactedEducation = parsedResume.education.map((edu, idx) => {
window.localVault.dates.education[idx] = edu.dates || '';
window.localVault.educationLabels[idx] = edu.gpaLabel || 'GPA';
const universityToken = getUniversityToken(edu.university);
const locationToken = getLocationToken(edu.location);
const entry = {
degree: edu.degree,
university: universityToken,
location: locationToken,
};
if (edu.gpa) {
entry.gpa = edu.gpa;
}
return entry;
});

// Apply free-text scrubbing after all tokens are registered
const redactedSummary = redactFreeText(parsedResume.summary);
redactedExperience.forEach((exp) => {
exp.bullets = exp.bullets.map(redactFreeText);
});
redactedProjects.forEach((proj) => {
proj.bullets = proj.bullets.map(redactFreeText);
});

return {
summary: redactedSummary,
experience: redactedExperience,
projects: redactedProjects,
education: redactedEducation,
skills: Object.fromEntries(
  Object.entries(parsedResume.skills || {}).map(([category, skills]) => [category, skills.slice()])
 ),
};
}

function restoreResumeObject(llmJsonObj) {
const unredactTokens = (str) => {
let text = String(str || '');
Object.entries(window.localVault.tokenToCompany).forEach(([tok, orig]) => {
text = text.replace(new RegExp(escapeRegex(tok), 'g'), orig);
});
Object.entries(window.localVault.tokenToUniversity).forEach(([tok, orig]) => {
text = text.replace(new RegExp(escapeRegex(tok), 'g'), orig);
});
Object.entries(window.localVault.tokenToLocation).forEach(([tok, orig]) => {
text = text.replace(new RegExp(escapeRegex(tok), 'g'), orig);
});
if (window.localVault.header.name) {
text = text.replace(/\[REDACTED_NAME\]/g, window.localVault.header.name);
}
return text;
};

const experienceList = Array.isArray(llmJsonObj.experience) ? llmJsonObj.experience : [];
const projectsList = Array.isArray(llmJsonObj.projects) ? llmJsonObj.projects : [];
const educationList = Array.isArray(llmJsonObj.education) ? llmJsonObj.education : [];
const skillsObject = llmJsonObj.skills && typeof llmJsonObj.skills === 'object' && !Array.isArray(llmJsonObj.skills)
  ? llmJsonObj.skills
  : {};

return {
cover_letter: unredactTokens(llmJsonObj.cover_letter || ''),
name: window.localVault.header.name || '',
contactHtml: window.localVault.header.contactHtml || '',
summary: unredactTokens(llmJsonObj.summary || ''),
experience: experienceList.map((exp, idx) => ({
role: unredactTokens(exp.role || ''),
company: unredactTokens(exp.company || ''),
location: unredactTokens(exp.location || ''),
dates: exp.dates ? unredactTokens(exp.dates) : window.localVault.dates.experience[idx] || '',
bullets: Array.isArray(exp.bullets) ? exp.bullets.map(unredactTokens) : [],
})),
projects: projectsList.map((proj, idx) => ({
name: unredactTokens(proj.name || ''),
link: proj.link || window.localVault.projectLinks[idx] || '',
dates: proj.dates ? unredactTokens(proj.dates) : window.localVault.dates.projects[idx] || '',
bullets: Array.isArray(proj.bullets) ? proj.bullets.map(unredactTokens) : [],
})),
education: educationList.map((edu, idx) => ({
degree: unredactTokens(edu.degree || ''),
university: unredactTokens(edu.university || ''),
location: unredactTokens(edu.location || ''),
dates: edu.dates
? unredactTokens(edu.dates).replace(/\\+$/, '').replace(/^\*|\*$/g, '').trim()
: window.localVault.dates.education[idx] || '',
gpaLabel: edu.gpaLabel || window.localVault.educationLabels[idx] || 'GPA',
gpa: unredactTokens(edu.gpa || ''),
})),
skills: Object.fromEntries(
  Object.entries(skillsObject).map(([category, skills]) => [
    category,
    Array.isArray(skills) ? skills.map(unredactTokens) : [],
  ])
),
};
}

function serializeResumeToMarkdown(resumeObj) {
const out = [];

if (resumeObj.name) {
out.push(`# **${resumeObj.name}**`);
}
if (resumeObj.contactHtml) {
out.push(resumeObj.contactHtml);
}
if (resumeObj.summary) {
out.push('');
out.push(resumeObj.summary);
}

if (resumeObj.experience && resumeObj.experience.length > 0) {
out.push('');
out.push('## Experience');
resumeObj.experience.forEach((exp) => {
const companyLoc = [exp.company, exp.location].filter(Boolean).join(', ');
const parts = [`**${exp.role}**`];
if (companyLoc) parts.push(`**${companyLoc}**`);
if (exp.dates) parts.push(`*${exp.dates}*`);
out.push(`### ${parts.join(' | ')}`);
(exp.bullets || []).forEach((b) => {
out.push(`- ${b}`);
});
out.push('');
});
}

if (resumeObj.projects && resumeObj.projects.length > 0) {
if (out[out.length - 1] !== '') out.push('');
out.push('## Projects');
resumeObj.projects.forEach((proj) => {
const titlePart = proj.link
? `[**${proj.name}**](${proj.link})`
: `**${proj.name}**`;
const parts = [titlePart];
if (proj.dates) parts.push(`*${proj.dates}*`);
out.push(`### ${parts.join(' | ')}`);
(proj.bullets || []).forEach((b) => {
out.push(`- ${b}`);
});
out.push('');
});
}

if (resumeObj.skills && Object.keys(resumeObj.skills).length > 0) {
if (out[out.length - 1] !== '') out.push('');
out.push('## Skills');
Object.entries(resumeObj.skills).forEach(([category, skills]) => {
if (Array.isArray(skills) && skills.length > 0) {
out.push(`* ${category}: ${skills.join(', ')}`);
}
});
}
  
if (resumeObj.education && resumeObj.education.length > 0) {
if (out[out.length - 1] !== '') out.push('');
out.push('## Education');
resumeObj.education.forEach((edu) => {
const uniLoc = [edu.university, edu.location].filter(Boolean).join(', ');
const parts = [`**${edu.degree}**`];
if (uniLoc) parts.push(uniLoc);
if (edu.dates) parts.push(`*${edu.dates}*`);
const hasGpa = Boolean(edu.gpa && String(edu.gpa).trim());
const lineEnding = hasGpa ? '\\' : '';
out.push(`- ${parts.join(' | ')}${lineEnding}`);
if (hasGpa) {
const label = edu.gpaLabel || 'GPA';
out.push(`  ${label}: ${edu.gpa}`);
}
});
}

return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

function serializeCoverLetterToMarkdown(resumeObj, coverLetter) {
const header = [];
if (resumeObj.name) header.push(`# **${resumeObj.name}**`);
if (resumeObj.contactHtml) header.push(resumeObj.contactHtml);
const body = String(coverLetter || '').trim();
if (body) header.push('', body);
const firstName = String(resumeObj?.name || '').trim().split(/\s+/)[0];
if (firstName) header.push('', `Best regards,\n${firstName}`);
return header.join('\n').trim();
}

function formatInlineMarkdown(text) {
let html = escapeHtml(String(text || '').replace(/\\+$/, ''));
// Markdown links [text](url)
html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
return `<a href="${escapeHtml(url)}">${label}</a>`;
});
// Bold **text**
html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
// Italic *text*
html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');
return html;
}

function renderMarkdownToHtml(mdText) {
const lines = String(mdText || '').replace(/\r\n/g, '\n').split('\n');
const htmlParts = [];
let i = 0;
let inList = false;

const closeList = () => {
if (inList) {
htmlParts.push('</ul>');
inList = false;
}
};

while (i < lines.length) {
const line = lines[i];
const trimmed = line.trim();

if (!trimmed) {
closeList();
i++;
continue;
}

// Pass through <p class="contact">...</p> block safely
if (/^<p\s+class=["']contact["']\s*>/i.test(trimmed)) {
closeList();
const contactLines = [];
while (i < lines.length) {
contactLines.push(lines[i].trim());
if (/<\/p>/i.test(lines[i])) {
i++;
break;
}
i++;
}
htmlParts.push(contactLines.join(' '));
continue;
}

if (trimmed.startsWith('# ')) {
closeList();
htmlParts.push(`<h1>${formatInlineMarkdown(trimmed.slice(2))}</h1>`);
i++;
continue;
}

if (trimmed.startsWith('## ')) {
closeList();
htmlParts.push(`<h2>${formatInlineMarkdown(trimmed.slice(3))}</h2>`);
i++;
continue;
}

if (trimmed.startsWith('### ')) {
closeList();
htmlParts.push(`<h3>${formatInlineMarkdown(trimmed.slice(4))}</h3>`);
i++;
continue;
}

if (/^[-*]\s+/.test(trimmed)) {
if (!inList) {
htmlParts.push('<ul>');
inList = true;
}
let itemHtml = formatInlineMarkdown(trimmed.replace(/^[-*]\s+/, ''));
// Check next line for indented Score or GPA detail
if (i + 1 < lines.length && /^\s{2,}/.test(lines[i + 1]) && !/^[-*]\s+/.test(lines[i + 1].trim())) {
i++;
itemHtml += `<br /><span class="text-[0.92em]">${formatInlineMarkdown(lines[i].trim())}</span>`;
}
htmlParts.push(`<li>${itemHtml}</li>`);
i++;
continue;
}

closeList();
htmlParts.push(`<p>${formatInlineMarkdown(trimmed)}</p>`);
i++;
}

closeList();
return htmlParts.join('\n');
}

function getResumeOutputSchema() {
return {
  type: 'object',
  properties: {
    reasoning: {type: 'string'},
    experience: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          role: { type: 'string' },
          company: { type: 'string' },
          location: { type: 'string' },
          bullets: { type: 'array', items: { type: 'string' } },
        },
        required: ['role', 'company', 'location', 'bullets'],
        additionalProperties: false,
      },
    },
    projects: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          bullets: { type: 'array', items: { type: 'string' } },
        },
        required: ['name', 'bullets'],
        additionalProperties: false,
      },
    },
    education: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          degree: { type: 'string' },
          university: { type: 'string' },
          location: { type: 'string' },
          gpa: { type: 'string' },
        },
        required: ['degree', 'university', 'location', 'gpa'],
        additionalProperties: false,
      },
    },
    skills: {
      type: 'object',
      additionalProperties: {
        type: 'array',
        items: { type: 'string' },
      },
    },
    summary: { type: 'string' },
    cover_letter: { type: 'string' }
  },
  required: ['experience', 'projects', 'education', 'skills','summary','cover_letter'],
  additionalProperties: false,
};
}

function buildJsonOutputSchemaExample() {
const schemaExample = {
reasoning:"your thoughts behind the job description's terminology and core requirements/stacks, reason behind the bullet point selection, thoughts behind the bullet point reframe and rephrase, and plan for summary and cover letter in .md format.",
experience: [
{
role: 'Role Title',
company: '[REDACTED_COMPANY_1]',
location: '[REDACTED_LOCATION_1]',
bullets: [
'Tailored high-impact bullet point grounded strictly in source inventory.',
],
},
],
projects: [
{
name: 'Project Name',
bullets: [
'Tailored project outcome bullet point grounded strictly in source inventory.',
],
},
],
education: [
{
degree: 'Level and Major',
university: '[REDACTED_UNIVERSITY_1]',
location: '[REDACTED_LOCATION_1]',
gpa: 'n/X',
},
],
skills: {
'category1': ['tech1','tech2','...'],
'category2': ['tech1','tech2','...']
},
summary: 'Tailored 3 sentence summary aligned to the job description...',
cover_letter: 'A tailored cover letter, within the requested word count...'
};

return [
'',
'',
'### Required JSON Output Structure Example:',
'```json',
JSON.stringify(schemaExample, null, 2),
'```',
'ONLY OUTPUT THE JSON'
].join('\n');
}

// =========================================================================
// 5. UI HELPERS (TOAST & CLIPBOARD)
// =========================================================================
