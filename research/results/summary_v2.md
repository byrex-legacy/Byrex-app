# BYREX research v2: ICT + volume, New York window, stop 70-100 pips
settings tested: 1848
volatility: {"2024": {"days": 239, "median_ny_range_pips": 193}, "2025": {"days": 239, "median_ny_range_pips": 282}, "2026": {"days": 239, "median_ny_range_pips": 532}}

## A. profitable in every year (n>=15 each year, pf>=1.1 each year), ranked by worst-year win rate
vwap | confirm | rr 1.0 | fund || ALL n72 win62.5% (low 51.0%) net1089p pf1.53 dd403 streak4 months+14/27 sl~72 || 2024: n19 57.9% pf1.24 | 2025: n32 56.2% pf1.17 | 2026: n21 76.2% pf2.95
vwap | confirm | tp 70 | fund || ALL n72 win62.5% (low 51.0%) net979p pf1.48 dd425 streak4 months+13/27 sl~72 || 2024: n19 57.9% pf1.24 | 2025: n32 56.2% pf1.15 | 2026: n21 76.2% pf2.73
fvg_h1 | confirm | tp 70 | news || ALL n228 win57.5% (low 51.0%) net1564p pf1.22 dd405 streak5 months+21/36 sl~72 || 2024: n87 57.5% pf1.24 | 2025: n71 54.9% pf1.1 | 2026: n70 60.0% pf1.32
fvg_h1 | confirm | half 3.0 | news+fund || ALL n121 win57.0% (low 48.1%) net1746p pf1.44 dd664 streak4 months+22/36 sl~73 || 2024: n41 53.7% pf1.34 | 2025: n42 57.1% pf1.31 | 2026: n38 60.5% pf1.72
fvg_h1 | confirm | half 2.0 | news+fund || ALL n121 win57.0% (low 48.1%) net1206p pf1.31 dd626 streak4 months+21/36 sl~73 || 2024: n41 53.7% pf1.16 | 2025: n42 57.1% pf1.18 | 2026: n38 60.5% pf1.62
fvg_h1 | confirm | half 3.0 | news || ALL n228 win56.1% (low 49.7%) net2804p pf1.37 dd530 streak5 months+24/36 sl~72 || 2024: n87 57.5% pf1.47 | 2025: n71 53.5% pf1.23 | 2026: n70 57.1% pf1.41
fvg_h1 | confirm | half 2.0 | news || ALL n228 win56.1% (low 49.7%) net2184p pf1.29 dd474 streak5 months+20/36 sl~72 || 2024: n87 57.5% pf1.42 | 2025: n71 53.5% pf1.11 | 2026: n70 57.1% pf1.33
fvg_h1 | confirm | half 3.0 | none || ALL n250 win54.8% (low 48.6%) net2655p pf1.31 dd476 streak6 months+20/36 sl~72 || 2024: n98 54.1% pf1.3 | 2025: n77 53.2% pf1.2 | 2026: n75 57.3% pf1.45
fvg_h1 | confirm | half 2.0 | none || ALL n250 win54.8% (low 48.6%) net1941p pf1.23 dd522 streak6 months+19/36 sl~72 || 2024: n98 54.1% pf1.24 | 2025: n77 53.2% pf1.11 | 2026: n75 57.3% pf1.35
fvg_h1 | confirm | half 3.0 | fund || ALL n137 win55.5% (low 47.1%) net1716p pf1.37 dd528 streak4 months+23/36 sl~73 || 2024: n50 50.0% pf1.18 | 2025: n46 56.5% pf1.28 | 2026: n41 61.0% pf1.75
fvg_h1 | confirm | tp 150 | news || ALL n228 win41.7% (low 35.5%) net3709p pf1.37 dd834 streak10 months+24/36 sl~72 || 2024: n87 41.4% pf1.34 | 2025: n71 40.8% pf1.35 | 2026: n70 42.9% pf1.43
fvg_h1 | confirm | rr 2.0 | news || ALL n228 win42.1% (low 35.9%) net3435p pf1.35 dd844 streak10 months+25/36 sl~72 || 2024: n87 42.5% pf1.35 | 2025: n71 40.8% pf1.28 | 2026: n70 42.9% pf1.42
fvg_h1 | confirm | rr 2.0 | none || ALL n250 win40.8% (low 34.9%) net3109p pf1.28 dd920 streak11 months+23/36 sl~72 || 2024: n98 39.8% pf1.2 | 2025: n77 40.3% pf1.25 | 2026: n75 42.7% pf1.41
fvg_h1 | confirm | tp 150 | none || ALL n250 win40.4% (low 34.5%) net3357p pf1.3 dd910 streak11 months+23/36 sl~72 || 2024: n98 38.8% pf1.2 | 2025: n77 40.3% pf1.31 | 2026: n75 42.7% pf1.41
fvg_h1 | limit sl85 | rr 2.0 | news+fund || ALL n88 win40.9% (low 31.2%) net1169p pf1.26 dd916 streak8 months+15/31 sl~85 || 2024: n44 43.2% pf1.34 | 2025: n26 38.5% pf1.19 | 2026: n18 38.9% pf1.21
vwap | limit sl70 | tp 150 | none || ALL n95 win38.9% (low 29.8%) net1054p pf1.25 dd803 streak11 months+19/34 sl~70 || 2024: n47 38.3% pf1.18 | 2025: n33 39.4% pf1.31 | 2026: n15 40.0% pf1.34
fvg_h1 | limit sl70 | rr 2.0 | news+fund || ALL n76 win40.8% (low 30.4%) net844p pf1.26 dd512 streak6 months+13/27 sl~70 || 2024: n39 38.5% pf1.11 | 2025: n21 38.1% pf1.15 | 2026: n16 50.0% pf1.88
vwap | confirm | rr 2.0 | fund || ALL n72 win44.4% (low 33.5%) net1536p pf1.51 dd666 streak7 months+18/27 sl~72 || 2024: n19 47.4% pf1.57 | 2025: n32 37.5% pf1.14 | 2026: n21 52.4% pf2.19
vwap | confirm | rr 2.0 | none || ALL n129 win42.6% (low 34.4%) net2122p pf1.39 dd859 streak8 months+19/34 sl~72 || 2024: n48 41.7% pf1.26 | 2025: n51 37.3% pf1.12 | 2026: n30 53.3% pf2.23
fvg_h1 | limit sl85 | rr 2.0 | fund || ALL n103 win39.8% (low 30.9%) net1124p pf1.21 dd1092 streak9 months+15/31 sl~85 || 2024: n54 40.7% pf1.22 | 2025: n30 40.0% pf1.27 | 2026: n19 36.8% pf1.11
fvg_h1 | confirm | tp 150 | news+fund || ALL n121 win42.1% (low 33.7%) net2145p pf1.41 dd613 streak8 months+20/36 sl~73 || 2024: n41 36.6% pf1.12 | 2025: n42 40.5% pf1.33 | 2026: n38 50.0% pf1.87
fvg_h1 | confirm | tp 200 | news || ALL n228 win35.1% (low 29.2%) net4210p pf1.38 dd784 streak10 months+21/36 sl~72 || 2024: n87 33.3% pf1.24 | 2025: n71 33.8% pf1.35 | 2026: n70 38.6% pf1.6
fvg_h1 | confirm | tp 200 | none || ALL n250 win34.4% (low 28.8%) net4158p pf1.34 dd860 streak11 months+23/36 sl~72 || 2024: n98 31.6% pf1.15 | 2025: n77 33.8% pf1.34 | 2026: n75 38.7% pf1.6
vwap | confirm | tp 200 | fund || ALL n72 win36.1% (low 26.0%) net1387p pf1.4 dd606 streak7 months+15/27 sl~72 || 2024: n19 42.1% pf1.56 | 2025: n32 31.2% pf1.21 | 2026: n21 38.1% pf1.6
fvg_h1 | confirm+volume | tp 200 | none || ALL n151 win34.4% (low 27.3%) net2650p pf1.36 dd857 streak9 months+21/35 sl~72 || 2024: n72 33.3% pf1.32 | 2025: n42 31.0% pf1.15 | 2026: n37 40.5% pf1.71
fvg_h1 | confirm+volume | tp 200 | news || ALL n137 win35.8% (low 28.2%) net2877p pf1.44 dd708 streak8 months+21/35 sl~72 || 2024: n62 35.5% pf1.45 | 2025: n39 30.8% pf1.13 | 2026: n36 41.7% pf1.78
fvg_h1 | confirm+volume | tp 200 | fund || ALL n83 win34.9% (low 25.6%) net1592p pf1.39 dd565 streak7 months+18/33 sl~73 || 2024: n39 33.3% pf1.34 | 2025: n23 30.4% pf1.1 | 2026: n21 42.9% pf1.87

## B. win rate >= 65% overall (n>=40), any consistency
fvg_h1 | confirm | tp 30 | news || ALL n228 win74.6% (low 68.5%) net302p pf1.07 dd487 streak5 months+23/36 sl~72 || 2024: n87 75.9% pf1.16 | 2025: n71 69.0% pf0.82 | 2026: n70 78.6% pf1.3
fvg_h1 | confirm | tp 30 | none || ALL n250 win74.0% (low 68.2%) net184p pf1.04 dd630 streak5 months+21/36 sl~72 || 2024: n98 72.4% pf0.97 | 2025: n77 70.1% pf0.86 | 2026: n75 80.0% pf1.42
sweep trend | confirm | tp 30 | news+fund || ALL n135 win75.6% (low 67.7%) net207p pf1.08 dd495 streak3 months+19/33 sl~76 || 2024: n73 78.1% pf1.26 | 2025: n42 71.4% pf0.86 | 2026: n20 75.0% pf1.07
sweep trend | confirm | tp 30 | fund || ALL n153 win74.5% (low 67.1%) net87p pf1.03 dd512 streak3 months+20/34 sl~76 || 2024: n79 74.7% pf1.05 | 2025: n49 73.5% pf0.96 | 2026: n25 76.0% pf1.14
fvg_h1 | confirm+volume | tp 30 | news || ALL n137 win74.5% (low 66.6%) net178p pf1.07 dd617 streak3 months+19/35 sl~72 || 2024: n62 74.2% pf1.06 | 2025: n39 64.1% pf0.66 | 2026: n36 86.1% pf2.17
fvg_h1 | confirm+volume | tp 30 | none || ALL n151 win73.5% (low 66.0%) net44p pf1.01 dd539 streak3 months+17/35 sl~72 || 2024: n72 70.8% pf0.89 | 2025: n42 66.7% pf0.74 | 2026: n37 86.5% pf2.24
fvg_h1 | confirm | tp 30 | news+fund || ALL n121 win74.4% (low 65.9%) net126p pf1.05 dd447 streak4 months+21/36 sl~73 || 2024: n41 73.2% pf1.01 | 2025: n42 69.0% pf0.82 | 2026: n38 81.6% pf1.54
fvg_h1 | confirm | tp 30 | fund || ALL n137 win73.7% (low 65.8%) net46p pf1.02 dd608 streak4 months+20/36 sl~73 || 2024: n50 68.0% pf0.78 | 2025: n46 71.7% pf0.93 | 2026: n41 82.9% pf1.68
sweep | confirm | tp 30 | news+fund || ALL n218 win72.0% (low 65.7%) net-420p pf0.91 dd1160 streak4 months+18/36 sl~76 || 2024: n110 76.4% pf1.17 | 2025: n68 70.6% pf0.84 | 2026: n40 62.5% pf0.57
sweep trend | confirm | tp 30 | news || ALL n242 win71.5% (low 65.5%) net-620p pf0.88 dd1092 streak4 months+19/36 sl~76 || 2024: n123 72.4% pf0.94 | 2025: n72 69.4% pf0.79 | 2026: n47 72.3% pf0.91
ob_h1 | confirm+volume | tp 30 | news || ALL n187 win72.2% (low 65.4%) net-266p pf0.93 dd743 streak5 months+17/35 sl~72 || 2024: n75 66.7% pf0.73 | 2025: n70 81.4% pf1.62 | 2026: n42 66.7% pf0.67
sweep | confirm | tp 30 | fund || ALL n238 win71.4% (low 65.4%) net-586p pf0.89 dd1109 streak4 months+17/36 sl~76 || 2024: n116 75.0% pf1.09 | 2025: n75 69.3% pf0.8 | 2026: n47 66.0% pf0.67
sweep | confirm | tp 30 | news || ALL n417 win69.8% (low 65.2%) net-1973p pf0.8 dd2651 streak4 months+15/36 sl~76 || 2024: n191 73.8% pf1.0 | 2025: n134 70.9% pf0.85 | 2026: n92 59.8% pf0.5
sweep | confirm | tp 30 | none || ALL n458 win69.4% (low 65.1%) net-2310p pf0.79 dd2740 streak5 months+12/36 sl~76 || 2024: n206 72.3% pf0.93 | 2025: n147 70.1% pf0.82 | 2026: n105 62.9% pf0.57
ob_h1 | confirm | tp 30 | news || ALL n311 win70.1% (low 64.8%) net-1111p pf0.84 dd1666 streak5 months+14/36 sl~72 || 2024: n110 69.1% pf0.82 | 2025: n101 73.3% pf1.01 | 2026: n100 68.0% pf0.72
ob_h1 | confirm | tp 30 | news+fund || ALL n174 win71.8% (low 64.7%) net-328p pf0.91 dd1127 streak4 months+16/36 sl~73 || 2024: n60 71.7% pf0.93 | 2025: n57 70.2% pf0.87 | 2026: n57 73.7% pf0.94
sweep trend | confirm | tp 30 | none || ALL n266 win70.3% (low 64.6%) net-1004p pf0.83 dd1393 streak4 months+17/36 sl~76 || 2024: n130 70.0% pf0.84 | 2025: n82 69.5% pf0.8 | 2026: n54 72.2% pf0.89
ob_h1 | confirm+volume | tp 30 | none || ALL n209 win70.8% (low 64.3%) net-610p pf0.87 dd919 streak5 months+17/35 sl~72 || 2024: n84 65.5% pf0.7 | 2025: n78 79.5% pf1.42 | 2026: n47 66.0% pf0.65
sweep | confirm+volume | tp 30 | none || ALL n320 win69.4% (low 64.1%) net-1581p pf0.79 dd1841 streak4 months+16/36 sl~76 || 2024: n177 70.1% pf0.83 | 2025: n94 69.1% pf0.78 | 2026: n49 67.3% pf0.7
ob_h1 | confirm | tp 30 | none || ALL n340 win68.8% (low 63.7%) net-1675p pf0.79 dd2134 streak5 months+16/36 sl~72 || 2024: n119 68.1% pf0.79 | 2025: n112 72.3% pf0.96 | 2026: n109 66.1% pf0.66
sweep | confirm+volume | tp 30 | news || ALL n289 win68.9% (low 63.3%) net-1574p pf0.77 dd1791 streak4 months+16/36 sl~75 || 2024: n162 71.0% pf0.86 | 2025: n87 67.8% pf0.73 | 2026: n40 62.5% pf0.57
ob_h1 | confirm+volume | tp 30 | news+fund || ALL n108 win72.2% (low 63.1%) net-146p pf0.94 dd532 streak3 months+19/33 sl~72 || 2024: n43 69.8% pf0.84 | 2025: n40 77.5% pf1.27 | 2026: n25 68.0% pf0.73
ob_h1 | confirm | tp 30 | fund || ALL n195 win69.7% (low 63.0%) net-808p pf0.82 dd1492 streak5 months+15/36 sl~73 || 2024: n67 70.1% pf0.86 | 2025: n65 69.2% pf0.82 | 2026: n63 69.8% pf0.77
vwap | confirm | tp 30 | none || ALL n129 win71.3% (low 63.0%) net-267p pf0.9 dd778 streak2 months+18/34 sl~72 || 2024: n48 70.8% pf0.89 | 2025: n51 64.7% pf0.67 | 2026: n30 83.3% pf1.75
vwap | confirm | tp 30 | news || ALL n113 win71.7% (low 62.8%) net-187p pf0.92 dd636 streak2 months+18/34 sl~72 || 2024: n42 73.8% pf1.04 | 2025: n45 62.2% pf0.6 | 2026: n26 84.6% pf1.9
silver bullet | limit edge | tp 30 | none || ALL n255 win68.2% (low 62.3%) net-1544p pf0.75 dd2136 streak5 months+14/35 sl~74 || 2024: n104 75.0% pf1.09 | 2025: n92 65.2% pf0.66 | 2026: n59 61.0% pf0.52
silver bullet | limit edge | tp 30 | news || ALL n255 win68.2% (low 62.3%) net-1544p pf0.75 dd2136 streak5 months+14/35 sl~74 || 2024: n104 75.0% pf1.09 | 2025: n92 65.2% pf0.66 | 2026: n59 61.0% pf0.52
ob_h1 | confirm+volume | tp 30 | fund || ALL n123 win70.7% (low 62.2%) net-379p pf0.86 dd692 streak3 months+15/33 sl~72 || 2024: n50 68.0% pf0.78 | 2025: n46 76.1% pf1.16 | 2026: n27 66.7% pf0.67
silver bullet | limit edge | tp 30 | fund || ALL n129 win70.5% (low 62.2%) net-462p pf0.84 dd1135 streak4 months+16/34 sl~74 || 2024: n49 79.6% pf1.41 | 2025: n49 69.4% pf0.8 | 2026: n31 58.1% pf0.47
silver bullet | limit edge | tp 30 | news+fund || ALL n129 win70.5% (low 62.2%) net-462p pf0.84 dd1135 streak4 months+16/34 sl~74 || 2024: n49 79.6% pf1.41 | 2025: n49 69.4% pf0.8 | 2026: n31 58.1% pf0.47

## C. best setting per setup (by total pips, n>=40)
fvg_h1 | limit sl70 | tp 200 | news || ALL n183 win32.2% (low 25.9%) net1707p pf1.19 dd1052 streak14 months+16/35 sl~70 || 2024: n89 34.8% pf1.28 | 2025: n51 33.3% pf1.29 | 2026: n43 25.6% pf0.93
fvg_h1 | limit sl85 | rr 2.0 | news || ALL n174 win39.7% (low 32.7%) net1696p pf1.19 dd1162 streak13 months+17/35 sl~85 || 2024: n88 42.0% pf1.26 | 2025: n46 41.3% pf1.34 | 2026: n40 32.5% pf0.91
fvg_h1 | limit sl100 | tp 150 | fund || ALL n94 win46.8% (low 37.0%) net1031p pf1.21 dd574 streak4 months+16/30 sl~100 || 2024: n51 45.1% pf1.08 | 2025: n26 42.3% pf1.05 | 2026: n17 58.8% pf2.04
fvg_h1 | confirm | tp 200 | news || ALL n228 win35.1% (low 29.2%) net4210p pf1.38 dd784 streak10 months+21/36 sl~72 || 2024: n87 33.3% pf1.24 | 2025: n71 33.8% pf1.35 | 2026: n70 38.6% pf1.6
fvg_h1 | confirm+volume | tp 200 | news || ALL n137 win35.8% (low 28.2%) net2877p pf1.44 dd708 streak8 months+21/35 sl~72 || 2024: n62 35.5% pf1.45 | 2025: n39 30.8% pf1.13 | 2026: n36 41.7% pf1.78
ob_h1 | limit sl70 | tp 100 | news || ALL n191 win45.0% (low 38.1%) net622p pf1.08 dd780 streak8 months+19/35 sl~70 || 2024: n78 42.3% pf0.96 | 2025: n68 48.5% pf1.25 | 2026: n45 44.4% pf1.06
ob_h1 | limit sl85 | tp 70 | news+fund || ALL n85 win58.8% (low 48.2%) net270p pf1.09 dd1007 streak4 months+15/32 sl~85 || 2024: n36 63.9% pf1.35 | 2025: n32 46.9% pf0.67 | 2026: n17 70.6% pf1.83
ob_h1 | limit sl100 | tp 70 | news+fund || ALL n85 win62.4% (low 51.7%) net255p pf1.08 dd977 streak3 months+17/32 sl~100 || 2024: n36 66.7% pf1.3 | 2025: n32 53.1% pf0.74 | 2026: n17 70.6% pf1.56
ob_h1 | confirm | tp 200 | news || ALL n311 win28.9% (low 24.2%) net814p pf1.05 dd1699 streak18 months+18/36 sl~72 || 2024: n110 26.4% pf0.95 | 2025: n101 27.7% pf0.97 | 2026: n100 33.0% pf1.24
ob_h1 | confirm+volume | tp 30 | news+fund || ALL n108 win72.2% (low 63.1%) net-146p pf0.94 dd532 streak3 months+19/33 sl~72 || 2024: n43 69.8% pf0.84 | 2025: n40 77.5% pf1.27 | 2026: n25 68.0% pf0.73
poc | limit sl70 | tp 200 | fund || ALL n50 win28.0% (low 17.5%) net143p pf1.05 dd511 streak7 months+10/25 sl~70 || 2024: n25 32.0% pf1.28 | 2025: n13 30.8% pf1.2 | 2026: n12 16.7% pf0.54
poc | limit sl85 | tp 200 | fund || ALL n50 win30.0% (low 19.1%) net-97p pf0.97 dd729 streak7 months+11/25 sl~85 || 2024: n25 36.0% pf1.29 | 2025: n13 30.8% pf0.99 | 2026: n12 16.7% pf0.45
poc | limit sl100 | tp 200 | fund || ALL n50 win32.0% (low 20.8%) net-307p pf0.91 dd972 streak7 months+9/25 sl~100 || 2024: n25 40.0% pf1.31 | 2025: n13 30.8% pf0.85 | 2026: n12 16.7% pf0.38
poc | confirm | tp 200 | fund || ALL n56 win28.6% (low 18.4%) net32p pf1.01 dd538 streak7 months+11/25 sl~73 || 2024: n22 31.8% pf1.15 | 2025: n15 26.7% pf0.94 | 2026: n19 26.3% pf0.92
poc | confirm+volume | tp 200 | none || ALL n61 win24.6% (low 15.5%) net-813p pf0.77 dd1574 streak12 months+10/28 sl~72 || 2024: n29 27.6% pf0.84 | 2025: n17 17.6% pf0.56 | 2026: n15 26.7% pf0.9
va | limit sl70 | tp 200 | fund || ALL n50 win26.0% (low 15.9%) net-140p pf0.95 dd1066 streak13 months+8/27 sl~70 || 2024: n26 15.4% pf0.49 | 2025: n16 56.2% pf3.47 | 2026: n8 0.0% pf0.0
va | limit sl85 | tp 150 | fund || ALL n42 win35.7% (low 23.0%) net-171p pf0.93 dd1172 streak9 months+9/25 sl~85 || 2024: n21 23.8% pf0.52 | 2025: n13 69.2% pf3.76 | 2026: n8 12.5% pf0.24
va | limit sl100 | half 2.0 | none || ALL n51 win49.0% (low 35.9%) net-134p pf0.95 dd1193 streak10 months+9/22 sl~100 || 2024: n31 45.2% pf0.75 | 2025: n16 56.2% pf1.42 | 2026: n4 50.0% pf0.94
va | confirm | tp 200 | fund || ALL n73 win38.4% (low 28.1%) net2121p pf1.62 dd1050 streak14 months+18/32 sl~73 || 2024: n28 21.4% pf0.71 | 2025: n21 57.1% pf3.59 | 2026: n24 41.7% pf1.82
va | confirm+volume | tp 200 | fund || ALL n41 win31.7% (low 19.6%) net449p pf1.21 dd999 streak13 months+11/24 sl~73 || 2024: n20 20.0% pf0.65 | 2025: n11 45.5% pf2.17 | 2026: n10 40.0% pf1.79
vwap | limit sl70 | tp 200 | fund || ALL n59 win37.3% (low 26.1%) net1232p pf1.46 dd584 streak8 months+16/24 sl~70 || 2024: n21 38.1% pf1.25 | 2025: n27 37.0% pf1.59 | 2026: n11 36.4% pf1.54
vwap | limit sl85 | rr 2.0 | fund || ALL n54 win46.3% (low 33.7%) net1441p pf1.57 dd440 streak5 months+14/24 sl~85 || 2024: n20 50.0% pf1.73 | 2025: n23 47.8% pf1.74 | 2026: n11 36.4% pf1.08
vwap | limit sl100 | tp 200 | fund || ALL n59 win44.1% (low 32.2%) net1352p pf1.41 dd618 streak6 months+15/24 sl~100 || 2024: n21 52.4% pf1.79 | 2025: n27 40.7% pf1.31 | 2026: n11 36.4% pf1.09
vwap | confirm | rr 2.0 | none || ALL n129 win42.6% (low 34.4%) net2122p pf1.39 dd859 streak8 months+19/34 sl~72 || 2024: n48 41.7% pf1.26 | 2025: n51 37.3% pf1.12 | 2026: n30 53.3% pf2.23
vwap | confirm+volume | half 2.0 | news || ALL n62 win58.1% (low 45.7%) net544p pf1.28 dd615 streak5 months+18/29 sl~71 || 2024: n28 50.0% pf1.01 | 2025: n23 56.5% pf1.17 | 2026: n11 81.8% pf3.41
ict+vol | limit sl70 | tp 200 | fund || ALL n53 win28.3% (low 18.0%) net63p pf1.02 dd796 streak10 months+11/24 sl~70 || 2024: n30 26.7% pf0.91 | 2025: n15 33.3% pf1.35 | 2026: n8 25.0% pf0.9
ict+vol | limit sl85 | rr 2.0 | fund || ALL n51 win39.2% (low 27.0%) net650p pf1.24 dd573 streak5 months+12/24 sl~85 || 2024: n29 34.5% pf1.02 | 2025: n14 50.0% pf1.9 | 2026: n8 37.5% pf1.14
ict+vol | limit sl100 | tp 200 | fund || ALL n53 win37.7% (low 25.9%) net293p pf1.09 dd708 streak5 months+12/24 sl~100 || 2024: n30 40.0% pf1.15 | 2025: n15 33.3% pf0.96 | 2026: n8 37.5% pf1.15
ict+vol | confirm | tp 50 | news+fund || ALL n52 win67.3% (low 53.8%) net360p pf1.28 dd514 streak6 months+15/24 sl~73 || 2024: n24 58.3% pf0.88 | 2025: n13 76.9% pf2.15 | 2026: n15 73.3% pf1.61
ict+vol | confirm+volume | tp 50 | news || ALL n64 win59.4% (low 47.1%) net-160p pf0.92 dd801 streak4 months+12/25 sl~71 || 2024: n40 55.0% pf0.78 | 2025: n15 80.0% pf2.58 | 2026: n9 44.4% pf0.47
sweep | confirm | tp 30 | news+fund || ALL n218 win72.0% (low 65.7%) net-420p pf0.91 dd1160 streak4 months+18/36 sl~76 || 2024: n110 76.4% pf1.17 | 2025: n68 70.6% pf0.84 | 2026: n40 62.5% pf0.57
sweep | confirm+volume | tp 30 | news+fund || ALL n147 win68.7% (low 60.8%) net-795p pf0.77 dd1189 streak3 months+15/33 sl~75 || 2024: n90 73.3% pf0.98 | 2025: n37 64.9% pf0.63 | 2026: n20 55.0% pf0.43
sweep+mss+fvg | limit edge | tp 200 | news || ALL n103 win28.2% (low 20.4%) net-182p pf0.97 dd862 streak8 months+13/27 sl~75 || 2024: n61 27.9% pf0.94 | 2025: n34 35.3% pf1.36 | 2026: n8 0.0% pf0.0
sweep+mss+fvg | limit 50% | tp 200 | news || ALL n111 win31.5% (low 23.6%) net855p pf1.15 dd760 streak8 months+17/29 sl~74 || 2024: n65 32.3% pf1.18 | 2025: n36 36.1% pf1.44 | 2026: n10 10.0% pf0.28
silver bullet | limit edge | rr 1.0 | fund || ALL n171 win54.4% (low 46.9%) net612p pf1.1 dd895 streak7 months+18/34 sl~75 || 2024: n68 60.3% pf1.43 | 2025: n67 53.7% pf1.03 | 2026: n36 44.4% pf0.79
silver bullet | limit 50% | tp 100 | fund || ALL n171 win45.0% (low 37.8%) net143p pf1.02 dd633 streak7 months+20/35 sl~73 || 2024: n63 42.9% pf0.93 | 2025: n64 50.0% pf1.29 | 2026: n44 40.9% pf0.82
sweep trend | confirm | tp 30 | news+fund || ALL n135 win75.6% (low 67.7%) net207p pf1.08 dd495 streak3 months+19/33 sl~76 || 2024: n73 78.1% pf1.26 | 2025: n42 71.4% pf0.86 | 2026: n20 75.0% pf1.07
sweep trend | confirm+volume | tp 30 | news+fund || ALL n86 win67.4% (low 57.0%) net-573p pf0.73 dd824 streak3 months+12/27 sl~74 || 2024: n56 75.0% pf1.09 | 2025: n21 52.4% pf0.37 | 2026: n9 55.6% pf0.45
sweep+mss+fvg trend | limit edge | tp 200 | news || ALL n42 win26.2% (low 15.3%) net-189p pf0.92 dd527 streak6 months+8/21 sl~75 || 2024: n26 23.1% pf0.81 | 2025: n12 41.7% pf1.7 | 2026: n4 0.0% pf0.0
sweep+mss+fvg trend | limit 50% | tp 200 | news || ALL n45 win28.9% (low 17.7%) net122p pf1.05 dd635 streak6 months+8/23 sl~74 || 2024: n28 28.6% pf1.06 | 2025: n12 41.7% pf1.77 | 2026: n5 0.0% pf0.0
silver bullet trend | limit edge | tp 200 | fund || ALL n158 win36.7% (low 29.6%) net3168p pf1.41 dd728 streak7 months+20/35 sl~75 || 2024: n56 35.7% pf1.29 | 2025: n70 41.4% pf1.76 | 2026: n32 28.1% pf0.96
silver bullet trend | limit 50% | tp 200 | none || ALL n264 win32.2% (low 26.9%) net2370p pf1.17 dd1558 streak13 months+22/36 sl~74 || 2024: n96 31.2% pf1.11 | 2025: n104 36.5% pf1.49 | 2026: n64 26.6% pf0.85

## E. honest forward check: best exit/filter chosen on 2024+2025 only, then its 2026 result (never seen when choosing)
fvg_h1 | confirm | tp 150 | news || ALL n228 win41.7% (low 35.5%) net3709p pf1.37 dd834 streak10 months+24/36 sl~72 || 2024: n87 41.4% pf1.34 | 2025: n71 40.8% pf1.35 | 2026: n70 42.9% pf1.43
fvg_h1 | confirm+volume | tp 200 | news || ALL n137 win35.8% (low 28.2%) net2877p pf1.44 dd708 streak8 months+21/35 sl~72 || 2024: n62 35.5% pf1.45 | 2025: n39 30.8% pf1.13 | 2026: n36 41.7% pf1.78
vwap | confirm | tp 200 | fund || ALL n72 win36.1% (low 26.0%) net1387p pf1.4 dd606 streak7 months+15/27 sl~72 || 2024: n19 42.1% pf1.56 | 2025: n32 31.2% pf1.21 | 2026: n21 38.1% pf1.6
ict+vol | confirm | half 3.0 | news+fund || ALL n52 win55.8% (low 42.3%) net345p pf1.2 dd452 streak6 months+13/24 sl~73 || 2024: n24 50.0% pf1.14 | 2025: n13 61.5% pf1.25 | 2026: n15 60.0% pf1.27
ict+vol | limit sl85 | rr 2.0 | fund || ALL n51 win39.2% (low 27.0%) net650p pf1.24 dd573 streak5 months+12/24 sl~85 || 2024: n29 34.5% pf1.02 | 2025: n14 50.0% pf1.9 | 2026: n8 37.5% pf1.14
fvg_h1 | limit sl85 | rr 1.0 | fund || ALL n59 win59.3% (low 46.6%) net758p pf1.36 dd464 streak4 months+14/28 sl~85 || 2024: n29 55.2% pf1.15 | 2025: n19 68.4% pf2.02 | 2026: n11 54.5% pf1.12
vwap | limit sl85 | rr 2.0 | fund || ALL n54 win46.3% (low 33.7%) net1441p pf1.57 dd440 streak5 months+14/24 sl~85 || 2024: n20 50.0% pf1.73 | 2025: n23 47.8% pf1.74 | 2026: n11 36.4% pf1.08
fvg_h1 | limit sl70 | tp 200 | fund || ALL n111 win32.4% (low 24.4%) net1241p pf1.23 dd840 streak10 months+17/33 sl~70 || 2024: n55 32.7% pf1.18 | 2025: n34 35.3% pf1.47 | 2026: n22 27.3% pf1.01
vwap | limit sl70 | tp 150 | fund || ALL n50 win42.0% (low 29.4%) net1001p pf1.48 dd365 streak5 months+15/24 sl~70 || 2024: n18 38.9% pf1.33 | 2025: n23 47.8% pf1.85 | 2026: n9 33.3% pf1.01
silver bullet trend | limit edge | tp 200 | fund || ALL n158 win36.7% (low 29.6%) net3168p pf1.41 dd728 streak7 months+20/35 sl~75 || 2024: n56 35.7% pf1.29 | 2025: n70 41.4% pf1.76 | 2026: n32 28.1% pf0.96
fvg_h1 | limit sl100 | tp 200 | fund || ALL n111 win38.7% (low 30.2%) net937p pf1.14 dd1384 streak10 months+13/33 sl~100 || 2024: n55 41.8% pf1.23 | 2025: n34 38.2% pf1.18 | 2026: n22 31.8% pf0.89
vwap | limit sl100 | tp 150 | fund || ALL n50 win50.0% (low 36.6%) net1161p pf1.46 dd368 streak3 months+15/24 sl~100 || 2024: n18 50.0% pf1.53 | 2025: n23 56.5% pf1.86 | 2026: n9 33.3% pf0.71
poc | limit sl70 | tp 200 | fund || ALL n50 win28.0% (low 17.5%) net143p pf1.05 dd511 streak7 months+10/25 sl~70 || 2024: n25 32.0% pf1.28 | 2025: n13 30.8% pf1.2 | 2026: n12 16.7% pf0.54
silver bullet | limit edge | rr 1.0 | fund || ALL n171 win54.4% (low 46.9%) net612p pf1.1 dd895 streak7 months+18/34 sl~75 || 2024: n68 60.3% pf1.43 | 2025: n67 53.7% pf1.03 | 2026: n36 44.4% pf0.79
vwap | confirm+volume | tp 200 | fund || ALL n39 win33.3% (low 20.6%) net284p pf1.14 dd547 streak7 months+8/22 sl~73 || 2024: n14 35.7% pf1.0 | 2025: n17 41.2% pf1.84 | 2026: n8 12.5% pf0.36
silver bullet | limit 50% | rr 1.0 | fund || ALL n156 win52.6% (low 44.8%) net93p pf1.02 dd763 streak5 months+13/35 sl~74 || 2024: n61 55.7% pf1.16 | 2025: n56 53.6% pf1.07 | 2026: n39 46.2% pf0.8
sweep+mss+fvg trend | limit 50% | tp 200 | news || ALL n45 win28.9% (low 17.7%) net122p pf1.05 dd635 streak6 months+8/23 sl~74 || 2024: n28 28.6% pf1.06 | 2025: n12 41.7% pf1.77 | 2026: n5 0.0% pf0.0
ob_h1 | limit sl70 | tp 70 | none || ALL n168 win51.8% (low 44.3%) net-84p pf0.99 dd819 streak5 months+13/36 sl~70 || 2024: n74 55.4% pf1.14 | 2025: n57 52.6% pf1.02 | 2026: n37 43.2% pf0.7
sweep+mss+fvg | limit 50% | tp 200 | news || ALL n111 win31.5% (low 23.6%) net855p pf1.15 dd760 streak8 months+17/29 sl~74 || 2024: n65 32.3% pf1.18 | 2025: n36 36.1% pf1.44 | 2026: n10 10.0% pf0.28
silver bullet trend | limit 50% | tp 200 | fund || ALL n149 win34.2% (low 27.1%) net2078p pf1.28 dd912 streak7 months+19/34 sl~74 || 2024: n47 34.0% pf1.21 | 2025: n66 40.9% pf1.78 | 2026: n36 22.2% pf0.69

## D. win rate against target size (filter none), shows the 70% trade-off
fvg_h1 | confirm || tp 30: 74.0% net184p | tp 50: 63.6% net689p | tp 70: 56.4% net1316p | tp 100: 46.8% net1325p | tp 150: 40.4% net3357p | tp 200: 34.4% net4158p
fvg_h1 | confirm+volume || tp 30: 73.5% net44p | tp 50: 62.9% net263p | tp 70: 54.3% net337p | tp 100: 47.0% net905p | tp 150: 39.7% net1877p | tp 200: 34.4% net2650p
ob_h1 | limit sl70 || tp 30: 59.8% net-1216p | tp 50: 53.8% net-1116p | tp 70: 51.8% net-84p | tp 100: 43.1% net12p | tp 150: 31.7% net-970p | tp 200: 27.4% net-152p
ob_h1 | limit sl85 || tp 30: 64.1% net-1311p | tp 50: 59.1% net-1086p | tp 70: 54.8% net-524p | tp 100: 45.9% net-692p | tp 150: 35.2% net-1439p | tp 200: 31.0% net-513p
ob_h1 | limit sl100 || tp 30: 67.4% net-1416p | tp 50: 62.9% net-1191p | tp 70: 58.3% net-709p | tp 100: 49.1% net-1050p | tp 150: 38.8% net-1756p | tp 200: 33.5% net-1504p
ob_h1 | confirm || tp 30: 68.8% net-1675p | tp 50: 58.8% net-1152p | tp 70: 50.6% net-1121p | tp 100: 41.8% net-1101p | tp 150: 33.8% net100p | tp 200: 28.8% net785p
ob_h1 | confirm+volume || tp 30: 70.8% net-610p | tp 50: 59.3% net-601p | tp 70: 51.2% net-513p | tp 100: 40.7% net-1078p | tp 150: 31.6% net-974p | tp 200: 25.8% net-1187p
poc | confirm || tp 30: 59.8% net-1377p | tp 50: 51.0% net-1298p | tp 70: 43.1% net-1405p | tp 100: 35.3% net-1476p | tp 150: 29.4% net-1101p | tp 200: 24.5% net-1150p
poc | confirm+volume || tp 30: 54.1% net-1221p | tp 50: 44.3% net-1332p | tp 70: 37.7% net-1352p | tp 100: 32.8% net-1172p | tp 150: 27.9% net-940p | tp 200: 24.6% net-813p
va | confirm || tp 30: 69.2% net-574p | tp 50: 57.1% net-671p | tp 70: 45.9% net-1299p | tp 100: 40.6% net-659p | tp 150: 37.6% net1026p | tp 200: 33.1% net1662p
va | confirm+volume || tp 30: 70.4% net-211p | tp 50: 53.5% net-695p | tp 70: 38.0% net-1503p | tp 100: 32.4% net-1386p | tp 150: 28.2% net-1018p | tp 200: 25.4% net-734p
vwap | confirm || tp 30: 71.3% net-267p | tp 50: 66.7% net853p | tp 70: 57.4% net878p | tp 100: 47.3% net882p | tp 150: 41.1% net1851p | tp 200: 30.2% net437p
vwap | confirm+volume || tp 30: 71.2% net-183p | tp 50: 63.0% net137p | tp 70: 56.2% net357p | tp 100: 43.8% net51p | tp 150: 38.4% net443p | tp 200: 28.8% net-336p
ict+vol | confirm || tp 30: 68.6% net-536p | tp 50: 61.0% net-45p | tp 70: 49.2% net-632p | tp 100: 35.6% net-1662p | tp 150: 28.8% net-1391p | tp 200: 21.2% net-2286p
ict+vol | confirm+volume || tp 30: 64.5% net-674p | tp 50: 56.6% net-448p | tp 70: 46.1% net-733p | tp 100: 35.5% net-1043p | tp 150: 25.0% net-1459p | tp 200: 21.1% net-1552p
sweep | confirm || tp 30: 69.4% net-2310p | tp 50: 55.0% net-4379p | tp 70: 46.9% net-4776p | tp 100: 37.6% net-6008p | tp 150: 30.1% net-5709p | tp 200: 24.2% net-7310p
sweep | confirm+volume || tp 30: 69.4% net-1581p | tp 50: 53.8% net-3515p | tp 70: 45.9% net-3719p | tp 100: 36.6% net-4601p | tp 150: 29.1% net-4507p | tp 200: 24.4% net-4799p
sweep+mss+fvg | limit edge || tp 30: 60.3% net-972p | tp 50: 54.2% net-765p | tp 70: 45.7% net-989p | tp 100: 39.2% net-823p | tp 150: 31.2% net-876p | tp 200: 27.0% net-534p
sweep+mss+fvg | limit 50% || tp 30: 63.8% net-702p | tp 50: 55.8% net-656p | tp 70: 46.9% net-928p | tp 100: 40.6% net-653p | tp 150: 33.3% net-390p | tp 200: 29.8% net334p
silver bullet | limit edge || tp 30: 68.2% net-1544p | tp 50: 57.2% net-1667p | tp 70: 52.1% net-661p | tp 100: 44.6% net6p | tp 150: 35.4% net218p | tp 200: 28.9% net-744p
silver bullet | limit 50% || tp 30: 65.7% net-1761p | tp 50: 54.4% net-2262p | tp 70: 50.7% net-1073p | tp 100: 43.8% net-230p | tp 150: 34.7% net-57p | tp 200: 28.1% net-1105p
sweep trend | confirm || tp 30: 70.3% net-1004p | tp 50: 55.6% net-2244p | tp 70: 45.5% net-3219p | tp 100: 37.2% net-3408p | tp 150: 31.6% net-2017p | tp 200: 25.6% net-2762p
sweep trend | confirm+volume || tp 30: 68.6% net-964p | tp 50: 50.9% net-2509p | tp 70: 42.9% net-2756p | tp 100: 34.9% net-2917p | tp 150: 29.7% net-1932p | tp 200: 25.7% net-1583p
silver bullet trend | limit edge || tp 30: 66.7% net-1318p | tp 50: 58.9% net-733p | tp 70: 53.3% net-40p | tp 100: 48.5% net1802p | tp 150: 39.0% net2395p | tp 200: 32.5% net2549p
silver bullet trend | limit 50% || tp 30: 64.4% net-1319p | tp 50: 54.1% net-1649p | tp 70: 50.2% net-840p | tp 100: 47.1% net1248p | tp 150: 38.8% net2242p | tp 200: 32.2% net2370p
