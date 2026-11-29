# FRONTEND_REVIEW

Format: ID | Severity | file:line | problem + trigger | minimal fix

## High

F1 | High | productadminlist.ts:37, productform.ts:48,52,61, categoryadmin.ts:30, subcategoryadmin.ts:34,41 | CONFIRMED FRONTEND_TODO M1 — admin pages still call the public filtered endpoints (GET /product, /category, /subCategory, GET /product/:id), so soft-deleted/inactive products, categories, subcategories are invisible and uneditable in the dashboard; editing a deleted product 404s (productform edit mode); category dropdowns omit inactive categories. No service method calls /all or /id/:id anywhere | Add ProductService.getProductsAdmin()/getProductByIdAdmin(), Category/SubCategory get*Admin(); switch the 5 admin load points to them

F2 | High | error-interceptor.ts:10-16 | 401 branch navigates to /login unconditionally — with backend L2 every failed login is now 401, so a failed login triggers a router navigation (same-route no-op today, wrong by design); 403 branch navigates for any non-login 403, so a blocked user placing an order (server preventBlocked → 403) gets bounced to /login instead of seeing "Account is blocked from ordering" | Add the same `!req.url?.includes('/login')` guard to the 401 branch; drop the auto-redirect for 403 entirely and let components show the error

## Medium

F3 | Medium | productform.ts:33-44,123-157 | No validation: price/stock accept negatives, name/desc/category/slug empty are all sent as-is (server now 400s); no disabled/loading state on submit → double-click creates duplicate products then 409 | Add Validators.required + min(0) for price/stock, disable button while request pending

F4 | Medium | signup.ts:26-30, createadmin.ts:15-19, login.ts:24-27 | No client validation: password has no min length 8 (server H2 400s), name required unchecked; none of the three disable the button while submitting → double-click fires duplicate logins/creates | Add Validators.required + password minLength(8); disable while pending

F5 | Medium | env.prod.ts:2-3 | Hardcoded placeholder 'http://mydomain.com/api/' — a production build calls a dead domain; backend CORS is commented out so a cross-origin prod URL fails anyway | Use relative '/api/' (same origin behind a reverse proxy) or the real domain + enable server CORS

F6 | Medium | productdetails.ts:88-95 | Add-to-cart button has no disabled/loading state → double-click sends two addItem calls (guest cart accumulates the quantity twice; server cart adds on both) | Disable button until the observable settles; also clamp quantity in onQuantityChange (56-58) to [1, stock] — the HTML [max] attr alone does not stop typed values

F7 | Medium | product-resolver.ts:22-32 | resolve() has no catchError: opening /products-list/<bad-or-deleted-slug> → 404 error aborts the navigation silently, user stays wherever they were with no notfound page; productdetails.ts:51 swallows the param-refetch error with console.log | catchError(() => router.parseUrl or navigate('/notfound')) in the resolver; show an error state in productdetails

## Low

F8 | Low | auth-service.ts:67-69,32-43 | JWT kept in localStorage (XSS-readable) and role taken from the client-decoded token for guards; admin APIs are server-enforced so this is cosmetic, not a bypass | Acceptable for the scope; note only (httpOnly cookie would need backend work)

F9 | Low | user-guard.ts:5-27 | userGuard and userActivateGuard are identical bodies duplicated; account.ts:23-45 addForm/editForm have the same 9-field shape twice | Extract a shared factory / typed interface

F10 | Low | cartpage.ts:67-83 | changeQuantity/changeGuestQuantity fire a PUT on every change event with no integer validation (2.5 reaches server → 400) and no debounce; rapid edits race (next() loadCart re-syncs, so self-healing) | Clamp + Number.isInteger check before calling; optionally debounce

F11 | Low | product.model.ts — order.model.ts:44 `user: any`; nospace.pipes.ts:4 transform(value: any) crashes on null/undefined (replaceAll); (e: any) event params throughout; salesreport.ts:45 monthDate(month: any) | Type them (IUser, string | null guard, typed events)

F12 | Low | error-interceptor.ts:17 | Stale comment: "404 'Invalid email or password'" — login errors are 401 since backend L2 | Update comment

F13 | Low | checkoutpage.ts:80-85 | successMessage is set then the user is immediately navigated to /my-orders — dead UI state | Remove or navigate after a delay

F14 | Low | login.ts:34-37 | mergeGuestCart error is swallowed (`error: () => this.afterLogin()`) — a failed merge silently loses the guest cart (items stay in localStorage unmerged, badge may go stale) | At least clear/set a flag or retry; keep silent only for network-less cases

F15 | Low | app.routes.ts:90-94 | dashboard/account uses canMatch userGuard, so an admin clicking Account inside /dashboard is redirected to /login | Allow both roles on that child route or drop the guard

F16 | Low | productslist.ts:52,58-60,64-68, home.ts:27, categorylist.ts:27-38, header.ts:47-57 | Client-side isActive/isDeleted filters are now redundant (server M1 filters) — harmless duplication | Remove or keep as defense-in-depth; not required

F17 | Low | allorders.ts:29 | filterCtrl.valueChanges subscription never unsubscribed — the control is GC'd with the component so no real leak, but the pattern differs from route-scoped subs | takeUntilDestroyed or unsubscribe in onDestroy (pattern hygiene)

F18 | Low | productsadmin/productform.ts:123 | Productform submit has no pending state (covered in F3) but also no slug-collision feedback beyond the raw 409 message — acceptable | Show successMessage before navigating

## Security checks (per request #6)

- No innerHTML / bypassSecurityTrust / DomSanitizer usage anywhere — clean.
- No secrets hardcoded; no fetch of external URLs; only env.prod placeholder (F5).
- Role checks are client-side cosmetic; every admin API is server-authorized — confirmed OK.
- Token in localStorage noted as F8.

## FRONTEND_TODO.md items — confirmation

- H1 (order status/cancel): CONFIRMED HANDLED — allorders uses the same 8 statuses, surfaces 400/409 via getApiError and reloads on error; ordershistory canCancel matches pending/in progress.
- M2+M3 (error shape/codes): CONFIRMED COMPATIBLE — get-api-error.ts reads {error:...} (and legacy string); no component branches on 500.
- M1 (admin /all + /id/:id): CONFIRMED NOT DONE — F1. This is the main required change.
- H3 (cart 400/409): CONFIRMED HANDLED — cartpage/productdetails surface the messages; inputs have min=1; no integer clamp (F10).
- H2 (signup 400/409): CONFIRMED MISSING client validation (F4); server errors display correctly.
- L3 (order 409s): CONFIRMED COMPATIBLE — checkoutpage shows the message; no login redirect on 409.
- L7 (report 400): CONFIRMED COMPATIBLE — date inputs, error surfaced.
- L6 (confirm price 404): CONFIRMED HANDLED — cartpage shows the error.
- L2 (login 401 + interceptor note): PARTIALLY WRONG — the "message is lost" claim does not reproduce: the 401 navigation from /login is a same-route no-op and the Login component keeps its errorMessage. The recommended interceptor guard is still correct hygiene and currently missing (F2).

## Check #7 — report-service URL bug

NOT A BUG: report-service.ts:16-18 correctly prefixes '?' vs '&' via `url.includes('?')`; dates come from <input type="date"> (always YYYY-MM-DD).

## Proposed fix order

1. F1 (admin endpoints — the confirmed M1 TODO, biggest functional gap)
2. F2 (error interceptor 401/403)
3. F4 (login/signup/createadmin validation + loading states)
4. F3 (productform validation + pending state)
5. F6 (add-to-cart pending + quantity clamp)
6. F7 (resolver 404 → notfound)
7. F5 (env.prod URLs)
8. F8-F18 (low hygiene)
