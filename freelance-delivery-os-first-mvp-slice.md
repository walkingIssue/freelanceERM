# Freelance Delivery OS — First Valuable MVP Slice

## 1. Slice definition

### Name

**Project Heartbeat**

### Outcome

A freelancer can:

1. #### create a client and project;

- [`(Project)`](class)

2. #### connect a GitHub repository; 

- [`(EvidenceTrace)`](class)

3. #### import completed development activity;

- [`(Not sure)`]

4. #### turn that activity into a reviewed client update;

- [`(EvidenceProjection)`](class)

5. #### attach approved time and show budget consumption;

- [`(Not sure)`]

6. #### publish the update to a client portal;

- [`(PublicationEvent)`](class)

7. #### schedule a Zoom project meeting;

- [`(CommitmentEvent)`](class)

8. #### automatically prepare the agenda, context, invitation, and reminder.

- [`(DistilledTrace)`](class)

This is the first slice because it proves the complete product thesis:

```text
development activity
→ contextual project evidence
→ client communication
→ visible time/budget
→ meeting preparation
```

It serves both sides of the platform and removes a real administrative ceremony.

---

## 2. Scope boundary

### Included

- Solo freelancer account
- One workspace per account
- Clients and projects
- One client contact per project initially
- Passwordless client portal access
- GitHub repository connection
- Manual GitHub synchronization before webhooks
- Merged pull requests and linked issues
- Internal activity inbox
- Deterministic client-safe summaries first
- Optional AI rewrite behind an interface
- Manual time entries attached to activity
- Hourly project budget
- Update review and publication
- Client project timeline and budget view
- Zoom OAuth
- Zoom meeting creation
- Agenda and pre-meeting brief
- Invitation and one reminder
- Audit record for published communication

### Excluded

- GitLab
- Teams
- Multiple collaborators
- Full Kanban
- Automatic time inference
- Payment processing
- Full invoice generation
- Transcripts
- Native video
- Custom domains
- Retainers
- Multiple currencies
- Automatic external publication
- General CRM
- Mobile application

---

## 3. Technical shape

### Backend

- .NET 10 / ASP.NET Core 10                             x
- Minimal APIs                                          x
- EF Core 10                                            l
- PostgreSQL                                            x
- Feature-folder vertical slices                        x
- ASP.NET Core Identity                                 -> next
- Cookie authentication                                 -> next
- Magic-link client sessions                            l
- One hosted background worker for scheduled reminders  l
- OpenAPI                                               -> next
- xUnit + integration tests + Testcontainers            l 

### Frontend

- React 19 + TypeScript                                 x
- Vite 8                                                x
- TanStack Router                                       x
- TanStack Query                                        x
- Tailwind CSS 4                                        l
- shadcn/ui                                             l
- React Hook Form + Zod                                 l
- Vitest + Playwright                                   l

### Initial external providers

- GitHub App
- Zoom OAuth app
- One transactional email provider
- `INarrativeGenerator` with:
  - deterministic implementation;
  - optional AI implementation later.

---

## 4. Minimal database model

```text
Workspace
User
Client
ClientContact
Project
ClientPortalAccess
IntegrationConnection
RepositoryConnection
ProjectEvent
TimeEntry
ProjectBudget
UpdateDraft
PublishedUpdate
Meeting
Reminder
WebhookReceipt
OutboxMessage
AuditEntry
```

### Important constraints

- Every tenant-owned row has `WorkspaceId`.
- Every project-owned row has `ProjectId`.
- External events are unique by provider + external ID + event type.
- Published updates store an immutable snapshot.
- Client visibility is enforced by API queries, not only frontend filtering.

---

## 5. Screens

### Freelancer

1. Sign in
2. Dashboard / Needs attention
3. Clients
4. Create project
5. Project overview
6. GitHub connection
7. Activity inbox
8. Update review
9. Time and budget
10. Meeting preparation
11. Integration settings

### Client

1. Magic-link entry
2. Project overview
3. Timeline/updates
4. Time and budget
5. Meetings
6. Actions required

---

# 6. Ordered implementation tickets

Each ticket should be small enough to understand, implement, test, and commit independently. Do not begin the next milestone until the previous milestone has a working manual demo.

---

## MILESTONE M0 — Repository and walking skeleton

### MVP-001 — Create solution and frontend workspaces

**Tasks**
- Create ASP.NET Core server project.
- Create React/Vite TypeScript project.
- Create test projects.
- Add root README with startup commands.

**Acceptance**
- Server and frontend start locally.
- Frontend can call `GET /api/health`.
- One command or two documented commands run the stack.

---

### MVP-002 — Add PostgreSQL and EF Core

**Tasks**
- Add Docker Compose PostgreSQL.
- Add EF Core packages.
- Create initial DbContext.
- Add migration command documentation.

**Acceptance**
- A clean database can be created.
- Integration test can connect to PostgreSQL.

**Depends on:** MVP-001

---

### MVP-003 — Add shared API error handling

**Tasks**
- Configure Problem Details.
- Add validation-error format.
- Add correlation ID.
- Add global exception handling.

**Acceptance**
- Invalid requests return consistent JSON.
- Unexpected errors do not expose stack traces.

**Depends on:** MVP-001

---

### MVP-004 — Add test harness and CI

**Tasks**
- Add WebApplicationFactory.
- Add Testcontainers PostgreSQL.
- Add frontend unit-test setup.
- Add GitHub Actions build/test workflow.

**Acceptance**
- Backend integration test and frontend unit test pass in CI.

**Depends on:** MVP-001, MVP-002

### M0 demo

Open the frontend, call the real API, persist and retrieve one test record, and run tests locally.

---

## MILESTONE M1 — Freelancer identity, client, and project

### MVP-010 — Register and sign in freelancer

**Tasks**
- Add ASP.NET Core Identity.
- Add cookie authentication.
- Implement register, login, logout, and current-user endpoints.
- Build login/register screens.

**Acceptance**
- Freelancer can create an account and retain a secure session.

**Depends on:** MVP-002, MVP-003

---

### MVP-011 — Create initial workspace

**Tasks**
- Add `Workspace` and `WorkspaceMembership`.
- Create workspace during registration.
- Add tenant resolution to authenticated requests.

**Acceptance**
- Every authenticated request resolves one workspace.
- Tenant ID is never accepted directly from client input.

**Depends on:** MVP-010

---

### MVP-012 — Create client

**Tasks**
- Add `Client` and `ClientContact`.
- Add create/list/detail endpoints.
- Build client list and create form.

**Acceptance**
- Freelancer can create a client with name and contact email.
- Duplicate IDs from another workspace cannot be accessed.

**Depends on:** MVP-011

---

### MVP-013 — Create project

**Tasks**
- Add `Project`.
- Add project name, internal description, client description, status.
- Link project to client.
- Build create/detail screens.

**Acceptance**
- Freelancer can create and reopen a project.
- Project detail shows its client and empty state.

**Depends on:** MVP-012

---

### MVP-014 — Configure hourly budget

**Tasks**
- Add hourly rate, estimated hours, and budget visibility.
- Calculate maximum expected amount.
- Add edit endpoint and UI.

**Acceptance**
- Project shows rate, approved hours, and current cost.
- Client visibility can be enabled or disabled.

**Depends on:** MVP-013

### M1 demo

Sign in, create a client, create a project, set a rate and expected-hour budget.

---

## MILESTONE M2 — Client portal shell

### MVP-020 — Create client magic-link invitation

**Tasks**
- Generate single-use expiring token.
- Store only a token hash.
- Send or log the access link in development.
- Add token redemption endpoint.

**Acceptance**
- Client can open the project without a password.
- Expired, reused, or invalid links fail safely.

**Depends on:** MVP-013

---

### MVP-021 — Enforce client project authorization

**Tasks**
- Add client portal session.
- Restrict session to one client/project.
- Add authorization tests.

**Acceptance**
- Client cannot change a project ID to view another project.
- Internal fields never appear in client responses.

**Depends on:** MVP-020

---

### MVP-022 — Build client project overview

**Tasks**
- Show project name and client-facing description.
- Show current status.
- Show empty timeline, budget, meeting, and action sections.

**Acceptance**
- Freelancer and client see distinct project views derived from the same project.

**Depends on:** MVP-021

### M2 demo

Invite yourself as the client, open a private/incognito window, and verify that only the client projection is visible.

---

## MILESTONE M3 — Project event ledger

### MVP-030 — Persist normalized project events

**Tasks**
- Add `ProjectEvent`.
- Define initial event types.
- Add event uniqueness constraints.
- Add internal activity query.

**Acceptance**
- Events can be recorded once and listed newest first.
- Duplicate external events are rejected idempotently.

**Depends on:** MVP-013

---

### MVP-031 — Build internal activity inbox

**Tasks**
- Build project activity route.
- Show event source, type, occurrence time, title, and state.
- Add empty/loading/error states.

**Acceptance**
- Freelancer can inspect raw normalized activity.

**Depends on:** MVP-030

---

### MVP-032 — Add deterministic client-summary projection

**Tasks**
- Convert a merged-change event into plain-language title/body using rules.
- Remove branch names, commit hashes, and implementation noise.
- Mark output as a draft.

**Acceptance**
- Summary generation works without an AI key.
- Source evidence remains linked.

**Depends on:** MVP-030

### M3 demo

Insert a sample merged-PR event and see both the internal event and client-safe draft.

---

## MILESTONE M4 — GitHub manual import

### MVP-040 — Create GitHub App configuration

**Tasks**
- Register development GitHub App.
- Request minimum repository permissions.
- Implement installation callback.
- Store installation reference securely.

**Acceptance**
- Freelancer can install the app and return to the project.
- Secrets are not stored in plaintext configuration committed to Git.

**Depends on:** MVP-013

---

### MVP-041 — Select repository

**Tasks**
- List repositories available to the installation.
- Create `RepositoryConnection`.
- Build repository selector.

**Acceptance**
- One GitHub repository can be linked to one project.

**Depends on:** MVP-040

---

### MVP-042 — Import recently merged pull requests

**Tasks**
- Add manual “Sync now” action.
- Fetch merged PRs since the last cursor.
- Normalize each PR into `ProjectEvent`.
- Store source URL and metadata.

**Acceptance**
- Repeated sync does not duplicate events.
- Imported PRs appear in the activity inbox.

**Depends on:** MVP-041, MVP-030

---

### MVP-043 — Import linked issue context

**Tasks**
- Read issue references from PR metadata/body where available.
- Store linked issue title and URL as evidence.
- Do not create a full issue tracker.

**Acceptance**
- Update drafts can explain the reason for a change when a linked issue exists.

**Depends on:** MVP-042

### M4 demo

Merge a real PR in a test repository, press Sync now, and see it become an internal event and client-safe draft.

---

## MILESTONE M5 — Time, budget, and publication

### MVP-050 — Add manual time entry

**Tasks**
- Add date, duration, description, billable flag, and optional event link.
- Add create/edit/delete endpoints before approval.
- Build time-entry form.

**Acceptance**
- Freelancer can attach time to a merged PR or add standalone work.
- Duration is stored as minutes, not floating-point hours.

**Depends on:** MVP-014, MVP-030

---

### MVP-051 — Approve time entry

**Tasks**
- Add draft/approved states.
- Prevent editing approved entries without reopening.
- Recalculate project totals.

**Acceptance**
- Only approved billable time affects client-visible cost.

**Depends on:** MVP-050

---

### MVP-052 — Build budget projection

**Tasks**
- Calculate approved hours and amount.
- Calculate percentage of expected hours.
- Add threshold state.
- Build freelancer and client views.

**Acceptance**
- Both views reconcile to the same approved entries.
- Client view respects budget-visibility setting.

**Depends on:** MVP-051

---

### MVP-053 — Create update draft from selected events

**Tasks**
- Select one or more unpublished events.
- Generate title, body, completed work, current work, blocker, and next-step fields.
- Attach budget snapshot.
- Build review editor.

**Acceptance**
- Freelancer can edit every generated field.
- Draft shows its evidence before publication.

**Depends on:** MVP-032, MVP-052

---

### MVP-054 — Publish client update

**Tasks**
- Create immutable `PublishedUpdate`.
- Mark included events as published.
- Add audit entry.
- Show update on client timeline.

**Acceptance**
- Client immediately sees the update.
- Subsequent source changes do not silently alter the published snapshot.

**Depends on:** MVP-053, MVP-022

---

### MVP-055 — Send update notification email

**Tasks**
- Define `IEmailProvider`.
- Add development file/log provider.
- Add one production provider.
- Send short email with portal link.

**Acceptance**
- Publication queues one idempotent notification.
- Email contains no internal-only content.

**Depends on:** MVP-054

### M5 demo

Import a merged PR, add and approve time, review the generated update, publish it, and open the client portal to see progress and spend.

**This is the first product-complete stopping point.**

---

## MILESTONE M6 — Real-time GitHub ingestion

### MVP-060 — Receive GitHub webhook

**Tasks**
- Add webhook endpoint.
- Verify signature.
- Persist webhook receipt.
- Return quickly before processing.

**Acceptance**
- Invalid signatures are rejected.
- Duplicate delivery IDs are idempotent.

**Depends on:** MVP-040, MVP-030

---

### MVP-061 — Process merged-PR webhook

**Tasks**
- Convert the webhook to the same normalized event used by manual sync.
- Queue draft generation.
- Add retry status.

**Acceptance**
- Manual sync and webhook ingestion produce identical event shapes.

**Depends on:** MVP-060, MVP-042

---

### MVP-062 — Surface new activity in Needs attention

**Tasks**
- Add dashboard query.
- Show unpublished events and draft count.
- Link directly to review.

**Acceptance**
- A merged PR creates a visible next action for the freelancer.

**Depends on:** MVP-061, MVP-053

### M6 demo

Merge a PR and see a new update-review action appear without pressing Sync now.

---

## MILESTONE M7 — Zoom meeting administration

### MVP-070 — Connect Zoom account

**Tasks**
- Register OAuth app.
- Implement authorization-code flow.
- Encrypt refresh token.
- Add disconnect action.

**Acceptance**
- Freelancer can connect and disconnect Zoom.
- Expired access tokens refresh automatically.

**Depends on:** MVP-013

---

### MVP-071 — Create project meeting

**Tasks**
- Add meeting title, start, duration, timezone, participants.
- Call Zoom create-meeting endpoint.
- Store join link and provider ID.
- Show meeting in both project views.

**Acceptance**
- Meeting appears in Zoom and the platform.
- Only invited project contacts receive the client join link.

**Depends on:** MVP-070, MVP-022

---

### MVP-072 — Generate meeting agenda

**Tasks**
- Collect events and updates since the previous meeting.
- Include progress, budget, blockers, client actions, and decisions needed.
- Start with deterministic sections.

**Acceptance**
- Agenda can be generated without AI.
- Every section links to supporting project state.

**Depends on:** MVP-054, MVP-071

---

### MVP-073 — Build freelancer preparation brief

**Tasks**
- Show recent work.
- Show current spend.
- Show unresolved blockers.
- Show client questions/actions.
- Show likely meeting decisions.

**Acceptance**
- One screen contains the context required to prepare for the meeting.

**Depends on:** MVP-072

---

### MVP-074 — Send invitation with contextual summary

**Tasks**
- Generate invitation email.
- Include join link, agenda, portal link, and concise project status.
- Queue through email provider.

**Acceptance**
- Freelancer previews and approves the invitation.
- Invitation is recorded in the audit log.

**Depends on:** MVP-071, MVP-072, MVP-055

---

### MVP-075 — Schedule one reminder

**Tasks**
- Add `Reminder`.
- Add hosted background scheduler.
- Send reminder at configured lead time.
- Make sending idempotent.

**Acceptance**
- Reminder survives application restart.
- Duplicate job execution sends at most one email.

**Depends on:** MVP-074

### M7 demo

Create a Zoom meeting from the project, review the generated agenda, send the contextual invite, and observe the scheduled reminder.

**This is the intended first valuable MVP release.**

---

## MILESTONE M8 — AI enhancement, not AI dependency

Do this after the deterministic product works and after rate limits are no longer blocking you.

### MVP-080 — Define narrative-generator contract

**Tasks**
- Define structured input and output DTOs.
- Include evidence IDs.
- Require explicit fields for uncertainty and missing context.

**Acceptance**
- Deterministic and AI implementations satisfy the same contract.

---

### MVP-081 — Add AI client-summary generator

**Tasks**
- Send only approved/redacted context.
- Require structured output.
- Store model/provider/version and input evidence references.
- Fall back to deterministic output.

**Acceptance**
- Provider failure does not block the workflow.
- Generated claims can be traced to evidence.

**Depends on:** MVP-080, MVP-053

---

### MVP-082 — Add client-safety checks

**Tasks**
- Detect unsupported dates, costs, scope changes, blame, and promises.
- Mark sensitive drafts as requiring explicit approval.
- Show warnings inline.

**Acceptance**
- No AI-generated client communication auto-publishes.
- Unsupported claims are visible before approval.

**Depends on:** MVP-081

---

### MVP-083 — Add AI meeting brief rewrite

**Tasks**
- Rewrite deterministic agenda into concise client language.
- Preserve structured sections and evidence.
- Allow one-click revert to deterministic draft.

**Acceptance**
- AI improves wording but cannot remove required budget/blocker/action sections.

**Depends on:** MVP-081, MVP-072

---

# 7. API slice list

Initial routes should remain boring and explicit.

```text
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout
GET    /api/auth/me

GET    /api/clients
POST   /api/clients
GET    /api/clients/{clientId}

GET    /api/projects
POST   /api/projects
GET    /api/projects/{projectId}
PUT    /api/projects/{projectId}/budget

POST   /api/projects/{projectId}/client-access/invite
POST   /api/client-access/redeem
GET    /api/client/projects/{projectId}

POST   /api/projects/{projectId}/github/connect
GET    /api/projects/{projectId}/github/repositories
POST   /api/projects/{projectId}/github/repository
POST   /api/projects/{projectId}/github/sync
POST   /api/webhooks/github

GET    /api/projects/{projectId}/events
POST   /api/projects/{projectId}/time-entries
POST   /api/time-entries/{timeEntryId}/approve
GET    /api/projects/{projectId}/budget

POST   /api/projects/{projectId}/update-drafts
PUT    /api/update-drafts/{draftId}
POST   /api/update-drafts/{draftId}/publish

POST   /api/projects/{projectId}/zoom/connect
POST   /api/projects/{projectId}/meetings
POST   /api/meetings/{meetingId}/agenda
POST   /api/meetings/{meetingId}/send-invitation
POST   /api/meetings/{meetingId}/reminders
```

---

# 8. First-slice UI route map

```text
/
├─ /login
├─ /app
│  ├─ /attention
│  ├─ /clients
│  ├─ /clients/new
│  ├─ /clients/$clientId
│  ├─ /projects/new
│  └─ /projects/$projectId
│     ├─ /overview
│     ├─ /activity
│     ├─ /updates
│     ├─ /time-budget
│     ├─ /meetings
│     └─ /settings/integrations
└─ /portal/$projectId
   ├─ /overview
   ├─ /updates
   ├─ /budget
   └─ /meetings
```

---

# 9. Testing priorities

### Must be integration-tested

- Tenant isolation
- Client projection visibility
- Magic-link expiry/reuse
- GitHub webhook signature and idempotency
- Manual sync idempotency
- Approved-time budget calculation
- Immutable published-update snapshots
- Zoom token refresh
- Reminder idempotency

### Must have one Playwright path

```text
freelancer signs in
→ creates client/project
→ imports test PR
→ adds time
→ publishes update
→ client opens portal
→ sees update and budget
→ freelancer schedules meeting
```

Do not chase broad unit-test coverage. Test business boundaries and integration failure modes.

---

# 10. Recommended build order for this week

Work only through the next unchecked ticket.

```text
[ ] MVP-001 Solution and frontend
[ ] MVP-002 PostgreSQL and EF Core
[ ] MVP-003 Error handling
[ ] MVP-004 Tests and CI
[ ] MVP-010 Freelancer authentication
[ ] MVP-011 Workspace
[ ] MVP-012 Client
[ ] MVP-013 Project
[ ] MVP-014 Budget
[ ] MVP-020 Client magic link
[ ] MVP-021 Client authorization
[ ] MVP-022 Portal shell
```

At that point, stop and inspect the shape before integrating GitHub.

The first-week success criterion is not “AI-generated updates.” It is:

> The same project exists as a secure freelancer view and a deliberately different client view.

That is the structural foundation the rest of the product needs.

---

# 11. Anti-chaos rules

- Keep a single `CURRENT_TICKET.md` containing the active ticket and acceptance criteria.
- Do not implement anything not required by the current ticket.
- Commit when the acceptance criteria pass.
- Do not ask an agent to redesign the repository.
- Do not introduce MediatR, event sourcing, microservices, a generic repository, or a plugin framework.
- Keep provider-specific code behind a feature-local adapter.
- Keep the deterministic summary path permanently available.
- Prefer visible duplication over premature abstractions.
- Write one ADR only when a decision changes the repository shape.
- End every session by writing the next exact executable step.
