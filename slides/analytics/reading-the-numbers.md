# How to read the numbers

Downloads in four months: **100, 120, 140, 120**

| Figure | Question it answers | Here |
|---|---|---|
| Change | How does the newest value compare with the oldest? | +20 % |
| Average | What is a typical month? | 120 |
| Volatility | How far do months stray from the average? | 8.3 %, low |

A month without a value is a gap, not a zero.

<!--
Change: (120 - 100) / 100. Volatility: the average distance from 120 is (20 + 0 + 20 + 0) / 4 = 10, and 10 / 120 = 8.3 %.
By default, volatility is low below 40 % and high from 80 %. Administrators can change both limits.
High volatility is not bad in itself: a training platform may be busy only during courses.
Source: https://github.com/scorpion-monitoring/scorpion/blob/v0.22.0/docs/adr/0043-analytics-calculations-ranges-and-exports.md (checked for v0.22.0)
-->
