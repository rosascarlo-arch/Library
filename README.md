# Library Desk — Library Borrowing System (React Native + Expo + Supabase)

## 1. Supabase
1. Gumawa ng project sa supabase.com.
2. SQL Editor → i-paste at i-run ang `supabase/schema.sql` (tables + row level security).
3. Authentication → Providers → Email → **patayin ang "Confirm email"** para makapag-login agad habang nagte-test.
4. Settings → API → kopyahin ang Project URL at anon public key.

## 2. Run
```
copy .env.example .env      (ilagay ang URL at key)
npm install
npx expo install --fix      (para tumugma ang versions ng packages)
npx expo start --web        (browser)
npx expo start              (phone: scan QR gamit ang Expo Go)
```
Pagkabago ng `.env`, i-restart ang `npx expo start`.

## Business rules (src/lib.js, src/screens/Details.js)
- Hiram: 7 araw. Penalty: ₱5 kada araw na late (palitan sa `src/theme.js`).
- Hindi pwedeng mag-borrow kung walang available na kopya o kung hiram na ng borrower ang libro.
- Return: tataas ang available, ise-save ang penalty.
- Hindi pwedeng i-delete ang libro/borrower na may hindi pa naibabalik. May confirmation ang delete.
- Lahat ng records ay private sa user (RLS).
- May `console.log` sa mga if/else ng login, validation, borrow at return para makita sa console.
