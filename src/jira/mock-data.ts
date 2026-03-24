import type { JiraIssue, JiraUser, JiraStatus, JiraTransition } from './types.js';

// ============================================
// Seed Users
// ============================================
export const MOCK_USERS: Record<string, JiraUser> = {
    'user-001': {
        accountId: 'user-001',
        displayName: 'Sarah Chen',
        emailAddress: 'sarah.chen@company.com',
    },
    'user-002': {
        accountId: 'user-002',
        displayName: 'Alex Rivera',
        emailAddress: 'alex.rivera@company.com',
    },
    'user-003': {
        accountId: 'user-003',
        displayName: 'Priya Patel',
        emailAddress: 'priya.patel@company.com',
    },
    'user-004': {
        accountId: 'user-004',
        displayName: 'Marcus Johnson',
        emailAddress: 'marcus.j@company.com',
    },
};

// ============================================
// Statuses & Transitions
// ============================================
export const MOCK_STATUSES: Record<string, JiraStatus> = {
    todo: { id: '1', name: 'To Do', category: 'new' },
    inProgress: { id: '2', name: 'In Progress', category: 'indeterminate' },
    inReview: { id: '3', name: 'In Review', category: 'indeterminate' },
    readyForQA: { id: '4', name: 'Ready for QA', category: 'indeterminate' },
    done: { id: '5', name: 'Done', category: 'done' },
};

export const MOCK_TRANSITIONS: JiraTransition[] = [
    { id: '11', name: 'Start Progress', to: MOCK_STATUSES.inProgress },
    { id: '21', name: 'Submit for Review', to: MOCK_STATUSES.inReview },
    { id: '31', name: 'Move to QA', to: MOCK_STATUSES.readyForQA },
    { id: '41', name: 'Mark Done', to: MOCK_STATUSES.done },
    { id: '51', name: 'Reopen', to: MOCK_STATUSES.todo },
];

// ============================================
// Seed Issues
// ============================================
export const MOCK_ISSUES: JiraIssue[] = [
    {
        key: 'QA-1',
        id: '10001',
        self: 'https://mock-jira.atlassian.net/rest/api/3/issue/10001',
        fields: {
            summary: 'User Login Authentication Flow',
            description: `As a registered user, I want to be able to log in to the application using my email and password so that I can access my personalized dashboard.

## User Flow
1. User navigates to the login page
2. User enters their email address
3. User enters their password
4. User clicks "Sign In" button
5. System validates credentials
6. On success: redirect to dashboard
7. On failure: display appropriate error message`,
            issuetype: { id: '10001', name: 'Story', description: 'User story' },
            status: MOCK_STATUSES.readyForQA,
            priority: { id: '2', name: 'High' },
            assignee: MOCK_USERS['user-001'],
            reporter: MOCK_USERS['user-002'],
            labels: ['authentication', 'login', 'sprint-12'],
            created: '2026-03-20T09:00:00.000Z',
            updated: '2026-03-23T14:30:00.000Z',
            acceptanceCriteria: `**Given** a registered user with valid credentials
**When** they enter their email and password and click "Sign In"
**Then** they should be redirected to their dashboard

**Given** a user with invalid credentials
**When** they attempt to log in
**Then** they should see an error message "Invalid email or password"

**Given** a user who has not verified their email
**When** they attempt to log in
**Then** they should see a message to verify their email first

**Given** a user attempts login with empty fields
**When** they click "Sign In"
**Then** validation errors should appear for required fields

**Given** a user fails login 5 times
**When** they attempt a 6th login
**Then** the account should be temporarily locked for 15 minutes`,
            storyPoints: 8,
            sprint: { id: 12, name: 'Sprint 12', state: 'active' },
            subtasks: [
                { key: 'QA-1-1', fields: { summary: 'Implement login form UI', status: MOCK_STATUSES.done } },
                { key: 'QA-1-2', fields: { summary: 'Add credential validation API', status: MOCK_STATUSES.done } },
                { key: 'QA-1-3', fields: { summary: 'Handle error states', status: MOCK_STATUSES.inReview } },
            ],
            comment: {
                total: 2,
                comments: [
                    {
                        id: 'c-001',
                        author: MOCK_USERS['user-002'],
                        body: 'Backend API for auth is deployed to staging. Endpoint: POST /api/v1/auth/login',
                        created: '2026-03-21T10:00:00.000Z',
                        updated: '2026-03-21T10:00:00.000Z',
                    },
                    {
                        id: 'c-002',
                        author: MOCK_USERS['user-003'],
                        body: 'Rate limiting is set to 5 attempts per 15 minutes per IP. After 5 failed attempts the account is temporarily locked.',
                        created: '2026-03-22T11:00:00.000Z',
                        updated: '2026-03-22T11:00:00.000Z',
                    },
                ],
            },
        },
    },
    {
        key: 'QA-2',
        id: '10002',
        self: 'https://mock-jira.atlassian.net/rest/api/3/issue/10002',
        fields: {
            summary: 'Shopping Cart — Add / Remove Items',
            description: `As a customer, I want to add products to my shopping cart and remove them, so I can manage what I intend to purchase.

## Features
- Add product via "Add to Cart" button on product page
- Increment/decrement quantity in the cart
- Remove items entirely from the cart
- Display subtotal and item count in header cart badge
- Persist cart across page refreshes (localStorage)`,
            issuetype: { id: '10001', name: 'Story' },
            status: MOCK_STATUSES.readyForQA,
            priority: { id: '2', name: 'High' },
            assignee: MOCK_USERS['user-003'],
            reporter: MOCK_USERS['user-001'],
            labels: ['ecommerce', 'cart', 'sprint-12'],
            created: '2026-03-19T08:00:00.000Z',
            updated: '2026-03-23T16:00:00.000Z',
            acceptanceCriteria: `**Given** a product page with an available product
**When** the user clicks "Add to Cart"
**Then** the product is added to their cart and the cart badge shows updated count

**Given** a product already in the cart
**When** the user clicks "Add to Cart" again
**Then** the quantity for that product increments by 1

**Given** a cart with items
**When** the user decrements quantity to 0
**Then** the item is removed from the cart

**Given** a cart with items
**When** the user clicks "Remove" on an item
**Then** the item is immediately removed

**Given** a cart with items and the user refreshes the page
**When** the page reloads
**Then** the cart contents should persist`,
            storyPoints: 5,
            sprint: { id: 12, name: 'Sprint 12', state: 'active' },
            comment: {
                total: 1,
                comments: [
                    {
                        id: 'c-003',
                        author: MOCK_USERS['user-001'],
                        body: 'Cart API: GET /api/v1/cart, POST /api/v1/cart/items, DELETE /api/v1/cart/items/:id',
                        created: '2026-03-22T09:00:00.000Z',
                        updated: '2026-03-22T09:00:00.000Z',
                    },
                ],
            },
        },
    },
    {
        key: 'QA-3',
        id: '10003',
        self: 'https://mock-jira.atlassian.net/rest/api/3/issue/10003',
        fields: {
            summary: 'User Profile — Edit Personal Information',
            description: `As a user, I want to edit my profile information including name, email, avatar, and phone number so that my account details are up-to-date.

## Fields
- First Name, Last Name (required)
- Email (required, validated)
- Phone Number (optional, formatted)
- Avatar (upload image, max 5MB, jpg/png)
- Bio (optional, max 500 chars)`,
            issuetype: { id: '10001', name: 'Story' },
            status: MOCK_STATUSES.inProgress,
            priority: { id: '3', name: 'Medium' },
            assignee: MOCK_USERS['user-004'],
            reporter: MOCK_USERS['user-002'],
            labels: ['profile', 'user-management', 'sprint-12'],
            created: '2026-03-18T10:00:00.000Z',
            updated: '2026-03-23T09:00:00.000Z',
            acceptanceCriteria: `**Given** a logged-in user on the profile page
**When** they update their first name and click "Save"
**Then** the name is updated and a success toast is shown

**Given** a user editing their email
**When** they enter an invalid email format
**Then** a validation error is shown and save is disabled

**Given** a user uploading an avatar
**When** the file exceeds 5MB
**Then** an error message is shown: "File size must be under 5MB"

**Given** a user uploading an avatar
**When** the file type is not jpg or png
**Then** an error message is shown: "Only JPG and PNG formats are supported"`,
            storyPoints: 5,
            sprint: { id: 12, name: 'Sprint 12', state: 'active' },
            comment: { total: 0, comments: [] },
        },
    },
    {
        key: 'QA-4',
        id: '10004',
        self: 'https://mock-jira.atlassian.net/rest/api/3/issue/10004',
        fields: {
            summary: 'BUG: Search results page shows 500 error when query contains special characters',
            description: `## Steps to Reproduce
1. Navigate to the search page
2. Enter a search query with special characters: \`<script>alert('xss')</script>\`
3. Click "Search" or press Enter
4. Observe a 500 Internal Server Error page

## Expected Result
The search should sanitize input and return "No results found" or matching results.

## Actual Result
A 500 error page is displayed. Server logs show unescaped SQL injection attempt.

## Environment
- Browser: Chrome 122, Firefox 123
- OS: macOS 15, Windows 11
- Staging URL: https://staging.app.com`,
            issuetype: { id: '10004', name: 'Bug', description: 'A bug or defect' },
            status: MOCK_STATUSES.todo,
            priority: { id: '1', name: 'Highest' },
            assignee: MOCK_USERS['user-002'],
            reporter: MOCK_USERS['user-003'],
            labels: ['bug', 'security', 'search', 'critical'],
            created: '2026-03-23T08:00:00.000Z',
            updated: '2026-03-23T08:00:00.000Z',
            acceptanceCriteria: `**Given** a search query with special characters
**When** the search is executed
**Then** the input should be sanitized and safe results should be returned

**Given** any SQL injection or XSS payload in search input
**When** the search is executed
**Then** the application should remain secure and functional`,
            storyPoints: 3,
            sprint: { id: 12, name: 'Sprint 12', state: 'active' },
            comment: {
                total: 1,
                comments: [
                    {
                        id: 'c-004',
                        author: MOCK_USERS['user-003'],
                        body: 'This is a P0 security issue. The search API needs input sanitization and parameterized queries.',
                        created: '2026-03-23T08:30:00.000Z',
                        updated: '2026-03-23T08:30:00.000Z',
                    },
                ],
            },
        },
    },
    {
        key: 'QA-5',
        id: '10005',
        self: 'https://mock-jira.atlassian.net/rest/api/3/issue/10005',
        fields: {
            summary: 'BUG: Checkout payment form does not validate expired credit cards',
            description: `## Steps to Reproduce
1. Add an item to cart
2. Proceed to checkout
3. Enter credit card details with an expiry date in the past (e.g., 01/2024)
4. Click "Pay Now"
5. The payment is submitted and fails at the payment gateway level

## Expected Result
Client-side validation should catch the expired card before submission.

## Actual Result
No client-side validation. The request is sent to the payment gateway which returns a cryptic error.`,
            issuetype: { id: '10004', name: 'Bug' },
            status: MOCK_STATUSES.inProgress,
            priority: { id: '2', name: 'High' },
            assignee: MOCK_USERS['user-004'],
            reporter: MOCK_USERS['user-001'],
            labels: ['bug', 'payment', 'checkout', 'validation'],
            created: '2026-03-22T15:00:00.000Z',
            updated: '2026-03-23T10:00:00.000Z',
            acceptanceCriteria: `**Given** a user enters an expired credit card date
**When** they attempt to submit the payment
**Then** a client-side validation error should appear: "Card is expired"

**Given** a user enters a valid credit card expiry date
**When** they submit the payment
**Then** the payment should proceed normally`,
            storyPoints: 2,
            sprint: { id: 12, name: 'Sprint 12', state: 'active' },
            comment: { total: 0, comments: [] },
        },
    },
    {
        key: 'QA-6',
        id: '10006',
        self: 'https://mock-jira.atlassian.net/rest/api/3/issue/10006',
        fields: {
            summary: 'REST API — User Registration Endpoint',
            description: `As a developer, I need a REST API endpoint for user registration.

## Endpoint
POST /api/v1/auth/register

## Request Body
\`\`\`json
{
  "firstName": "string (required, 2-50 chars)",
  "lastName": "string (required, 2-50 chars)",
  "email": "string (required, valid email)",
  "password": "string (required, 8+ chars, 1 uppercase, 1 number, 1 special)"
}
\`\`\`

## Responses
- 201: User created successfully
- 400: Validation error (with field-level error messages)
- 409: Email already registered
- 500: Internal server error`,
            issuetype: { id: '10001', name: 'Story' },
            status: MOCK_STATUSES.readyForQA,
            priority: { id: '3', name: 'Medium' },
            assignee: MOCK_USERS['user-001'],
            reporter: MOCK_USERS['user-004'],
            labels: ['api', 'registration', 'authentication', 'sprint-12'],
            created: '2026-03-17T12:00:00.000Z',
            updated: '2026-03-23T11:00:00.000Z',
            acceptanceCriteria: `**Given** a valid registration payload
**When** POST /api/v1/auth/register is called
**Then** a 201 response with user data (without password) is returned

**Given** a registration with an existing email
**When** POST /api/v1/auth/register is called
**Then** a 409 response with message "Email already registered" is returned

**Given** a registration with password "short"
**When** POST /api/v1/auth/register is called
**Then** a 400 response with validation error for password field is returned

**Given** a registration with missing required fields
**When** POST /api/v1/auth/register is called
**Then** a 400 response with all missing field errors is returned`,
            storyPoints: 5,
            sprint: { id: 12, name: 'Sprint 12', state: 'active' },
            comment: {
                total: 1,
                comments: [
                    {
                        id: 'c-005',
                        author: MOCK_USERS['user-004'],
                        body: 'API is deployed to staging. Swagger docs at: https://staging.app.com/api-docs',
                        created: '2026-03-23T11:00:00.000Z',
                        updated: '2026-03-23T11:00:00.000Z',
                    },
                ],
            },
        },
    },
    {
        key: 'QA-7',
        id: '10007',
        self: 'https://mock-jira.atlassian.net/rest/api/3/issue/10007',
        fields: {
            summary: 'Dashboard — Display Real-time Analytics Widgets',
            description: `As a manager, I want to see real-time analytics widgets on the dashboard including:
- Total active users (live counter)
- Revenue chart (line chart, last 30 days)
- Order status breakdown (pie chart)
- Recent activity feed (last 20 events)

Widgets should auto-refresh every 30 seconds without full page reload.
Widgets should be responsive and stack on mobile.`,
            issuetype: { id: '10001', name: 'Story' },
            status: MOCK_STATUSES.todo,
            priority: { id: '3', name: 'Medium' },
            assignee: null,
            reporter: MOCK_USERS['user-002'],
            labels: ['dashboard', 'analytics', 'sprint-13'],
            created: '2026-03-24T08:00:00.000Z',
            updated: '2026-03-24T08:00:00.000Z',
            acceptanceCriteria: `**Given** a manager is on the dashboard page
**When** the page loads
**Then** all 4 analytics widgets should display with current data

**Given** the dashboard is open
**When** 30 seconds pass
**Then** all widgets should auto-refresh without page reload

**Given** the dashboard is viewed on mobile
**When** the viewport is under 768px
**Then** widgets should stack vertically in a single column`,
            storyPoints: 8,
            sprint: { id: 13, name: 'Sprint 13', state: 'future' },
            comment: { total: 0, comments: [] },
        },
    },
];
