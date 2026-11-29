Ready for review
Select text to add comments on the plan
Plan: Search-by-name box on the client list
Context
The client list (/clients) shows every client in a table with no way to narrow it down. We want a text box that filters the list by client name as the user types. The product list already does exactly this, so we copy its pattern instead of inventing a new one.

Reference: product-list.component.ts uses a FormControl + debounceTime(300) + combineLatest into a vm$ stream, rendered with async and @if.

Changes
1. client-list.component.ts
Switch from the subscribe-in-ngOnInit approach to the product-list's reactive style:

Add readonly search = new FormControl('', { nonNullable: true }).
Add searchTerm$: valueChanges → debounceTime(300) → startWith('') → trim + lowercase → distinctUntilChanged().
Add vm$ = combineLatest([clientService.getAll(), searchTerm$]) mapped to { filtered, total }, filtering on c.name.toLowerCase().includes(term).
Remove clients, loading, ngOnInit, OnInit; use inject(ClientService).
Imports: AsyncPipe, NgFor, ReactiveFormsModule, TranslocoPipe; add ChangeDetectionStrategy.OnPush (matches product list).
2. client-list.component.html
Add <input class="search" type="search" [formControl]="search" [placeholder]="'client.search' | transloco" /> under the heading. It stays outside the @if so it keeps focus while the list re-renders.
Wrap the content in @if (vm$ | async; as vm) { … } @else { loading }.
Replace the hardcoded Total clients: {{ clients.length }} with 'client.count' | transloco: { count: vm.filtered.length, total: vm.total }.
Show 'client.empty' when vm.filtered.length === 0.
Keep the <table> and loop over vm.filtered. No virtual scroll: the client list is short, so it isn't needed.
3. client-list.component.scss
Add the same .search rule as in the product list (width 320px, padding 8px, margin-bottom 8px).
4. i18n: en.json and hi.json, under client
key	en	hi
search	Search by name	नाम से खोजें
empty	No clients found	कोई ग्राहक नहीं मिला
count	Showing {{count}} of {{total}} clients	{{total}} में से {{count}} ग्राहक
Out of scope
Making the input a shared component. Two copies is fine for now; pull it out if a third list needs it.
Searching by email or city as well. It's a one-line change to the filter if you want it later.
Verification
npm start, open /clients.
Type part of a name in any case, e.g. "SHA" → the list filters after about 300ms and the count reads "Showing X of Y clients".
Type something that matches nothing → "No clients found" appears.
Clear the box → all clients come back.
Switch the language to Hindi → the placeholder, count and empty message are translated.
npx ng build compiles with no errors.
----------------------------------------
Ready for review
Select text to add comments on the plan
Planning prompt: client list search (for a new session)
All suggested answers were accepted. Paste the prompt below into a new session.

Goal
Add a box to the client list that searches clients by name. Plan the change only. Write no code until I approve the plan.

Context
Angular 17.3, standalone components, @jsverse/transloco 7, languages en and hi.
client-list uses an older style: the service comes in through the constructor, it subscribes in ngOnInit, it uses *ngIf/*ngFor with default change detection, and it shows "Total clients: N" as plain English text that isn't translated.
product-list already has the search pattern we want. It uses inject(), a FormControl('', { nonNullable: true }), and this chain: debounceTime(300), startWith(''), trim and lowercase, distinctUntilChanged(). It then uses combineLatest to build a vm$ with { filtered, total }, plus OnPush, @if and the async pipe. Its translation keys are product.search, product.empty and product.count.
ClientService.getAll() returns Observable<Client[]>. Client has { id, name, email, city }.
Karma/Jasmine is installed, but the repo has no *.spec.ts files yet.
Decisions already made
Match on client.name only.
Match anywhere in the name, ignore case and trim spaces (includes), the same as product.
Rewrite client-list in the product-list style: inject(), vm$ with the async pipe, OnPush, @if/@for with track client.id. Keep the table as it is, with no virtual scroll.
Add new keys client.search, client.empty and client.count (with {{count}}/{{total}}) to both en.json and hi.json. Base the Hindi wording on the product.* keys.
Replace "Total clients: N" with the translated client.count.
Debounce of 300ms.
Don't keep the search in the URL.
No custom clear button. Use type="search", which has a built-in clear.
Give the input an aria-label from client.search.
Add the first spec, client-list.component.spec.ts, and do a manual check in both languages.
Copy the pattern into client-list. Don't build a shared helper; list it as a follow-up only.
Files to read first
src/app/ng-components/client/client-list/client-list.component.ts, .html and .scss
src/app/ng-components/product/product-list/product-list.component.ts, .html and .scss (the reference pattern)
src/assets/i18n/en.json, src/assets/i18n/hi.json
src/app/ng-base/src/models/models.ts and src/app/ng-base/src/services/data.services.ts (read only)
Rules
Follow product-list's pattern closely. Don't invent a new approach.
Every user-visible string goes through Transloco, and each new key goes into both en and hi.
Keep the change small. Don't refactor unrelated code.
Limits
Do not touch anything under src/app/ng-base/src/data.
Do not change ng-base services or models, or product-list.
The only files you should need to change: the client-list folder, the new client-list spec, en.json and hi.json.
Output format
Give me a plan, not code, with these sections:

Files: each file to create or change, and why.
Steps: numbered and in order. For each step, say what changes, without full code.
Translation keys: proposed en and hi text for each new key.
Risks: for example, what shows while loading compared with the empty state, no ChangeDetectorRef calls left behind after the move to OnPush, a missing Hindi key falling back to the raw key, and test setup for Transloco (TranslocoTestingModule).
Tests: spec cases (filtering, debounce with fakeAsync/tick(300), empty state, count text) and manual checks (en/hi switch, typing, clearing, no matches).
Follow-ups: things out of scope, such as a shared search helper.
Stop after the plan and wait for my approval before writing any code.

Add Comment