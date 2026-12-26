---
title: UPI handles list: @okaxis, @ybl, @ptsbi and the apps behind them
h1: UPI handles and the apps behind them
description: Which UPI app gives out each handle, and which bank runs it. From official lists by NPCI, Yes Bank, BHIM and Federal Bank.
checked: 2026-12-26
script: /src/handles-page.js
---
The handle is the part of a UPI ID after the `@`. It names the bank that runs the ID for the app. That may not be the bank where you keep your money: you can have `@okaxis` in Google Pay with an account at any bank.

{{handles}}

## If a handle isn't here

It can still be real. Apps and banks add new ones often, and this list only has what we could read in an official source. Banks' own apps are mostly missing for that reason. Open the UPI ID in your own UPI app and check the name it shows.

The form on our home page suggests a fix when a handle looks like a typing slip, such as `@okaxs`. It never blocks one it doesn't know.

## Sources

{{handle-sources}}

Seen a mistake? [Say so on GitHub]({{repo}}/blob/main/CONTRIBUTING.md#upi-handles).
