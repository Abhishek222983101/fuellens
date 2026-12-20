"""Reference calculation: boiler efficiency by the indirect (heat-loss) method vs fuel moisture.
Formulas: BEE/ASME PTC 4 style, as written in the sources cited in docs/03-SYSTEM/SIMULATOR-SPEC.md.
Fuel compositions are ILLUSTRATIVE (typical literature ranges), not measured. Run: python3 -I indirect_efficiency.py
"""
FUELS = {
    # dry-basis ultimate analysis, wt% (C+H+O+N+S+ash = 100)
    "rice-husk-like": dict(C=38.0, H=4.9, O=36.5, N=0.5, S=0.1, ash=20.0),
    "wood-chip-like": dict(C=50.0, H=6.0, O=43.0, N=0.3, S=0.02, ash=0.68),
}
KCAL_PER_MJ = 238.846

def hhv_dry(f):  # Milne formula quoted on the Phyllis2 help page, MJ/kg dry
    return 0.341*f["C"] + 1.322*f["H"] - 0.12*f["O"] - 0.12*f["N"] + 0.0686*f["S"] - 0.0153*f["ash"]

def lhv_ar(f, w):  # Phyllis2 help page formulas, MJ/kg as received (w = moisture fraction)
    h = f["H"]/100.0
    lhv_dry = hhv_dry(f) - 2.443*8.936*h
    return lhv_dry*(1-w) - 2.443*w

def efficiency(f, w, o2=7.0, t_flue=160.0, t_amb=30.0, rad=1.5, unburnt=1.0):
    ar = {k: v*(1-w) for k, v in f.items() if k != "ash"}     # as-received mass fractions in % of fuel
    ash_ar = f["ash"]*(1-w)
    gcv = hhv_dry(f)*(1-w)*KCAL_PER_MJ                         # kcal/kg as received
    C, H, O, N, S = (ar[k]/100 for k in ("C", "H", "O", "N", "S"))
    th_air = (11.6*C*100 + 34.8*(H*100 - O*100/8) + 4.35*S*100)/100   # kg air / kg fuel
    ea = o2/(21.0-o2)                                          # excess-air fraction
    act_air = th_air*(1+ea)
    m_fg = C*44/12 + N + act_air*0.77 + (act_air-th_air)*0.23  # dry flue gas, kg/kg fuel (source formula)
    dt = t_flue - t_amb
    l1 = m_fg*0.24*dt/gcv*100
    l2 = 9*H*(584+0.45*dt)/gcv*100
    l3 = w*(584+0.45*dt)/gcv*100
    return dict(gcv=gcv, l1=l1, l2=l2, l3=l3, l4=rad, l5=unburnt, eff=100-(l1+l2+l3+rad+unburnt), ea=ea*100, ash_ar=ash_ar)

if __name__ == "__main__":
    for name, f in FUELS.items():
        print(f"\n### {name}  (dry HHV {hhv_dry(f):.2f} MJ/kg, Milne; ash {f['ash']} wt% dry)")
        print("| moisture % | LHV as-received MJ/kg | GCV kcal/kg | L1 dry flue % | L2 H2 % | L3 moisture % | efficiency % |")
        print("|---|---|---|---|---|---|---|")
        for wp in (10, 20, 30, 40, 50):
            w = wp/100; r = efficiency(f, w)
            print(f"| {wp} | {lhv_ar(f, w):.2f} | {r['gcv']:.0f} | {r['l1']:.1f} | {r['l2']:.1f} | {r['l3']:.1f} | {r['eff']:.1f} |")
        e20, e40 = efficiency(f, .2)["eff"], efficiency(f, .4)["eff"]
        l20, l40 = lhv_ar(f, .2), lhv_ar(f, .4)
        print(f"\n20%->40% moisture: efficiency {e20:.1f} -> {e40:.1f} ({e40-e20:+.1f} pts); LHV {l20:.2f} -> {l40:.2f} MJ/kg ({(l40/l20-1)*100:+.1f}%)")
        print("excess-air sensitivity at 30% moisture:", ", ".join(f"O2 {o}% -> {efficiency(f,.3,o2=o)['eff']:.1f}%" for o in (4, 6, 8, 10)))
    # ---- value stack for a 10 TPH boiler (parametric; prices from SAMARTH, steam use from iFOREST) ----
    steam_t_per_tph_year = 2950.0          # iFOREST: 2.95 kt steam per TPH-year of installed capacity (national mean)
    h_steam, h_fw = 2776.0, 335.0           # kJ/kg: sat. steam ~10 bar abs, feedwater 80 C (steam tables, rounded)
    gj_per_t = (h_steam-h_fw)/1000.0
    print("\n### Value stack, 10 TPH boiler (parametric)")
    print(f"steam enthalpy rise {gj_per_t:.3f} GJ/t; steam per year {10*steam_t_per_tph_year:,.0f} t")
    print("| fuel | LHV as-fired MJ/kg [ASSUMED] | efficiency [ASSUMED] | price Rs/kg (SAMARTH) | fuel t/yr | fuel cost Rs crore/yr | 1% saving Rs lakh/yr | 2% Rs lakh/yr |")
    print("|---|---|---|---|---|---|---|---|")
    for label, lhv, eff, price in (("raw agro-residue", 12.0, 0.75, 2.0), ("biomass pellets", 16.0, 0.80, 6.5)):
        fuel_t = 10*steam_t_per_tph_year*gj_per_t*1000/(eff*lhv)/1000   # tonnes/yr
        cost = fuel_t*1000*price
        print(f"| {label} | {lhv} | {eff:.0%} | {price} | {fuel_t:,.0f} | {cost/1e7:.2f} | {cost*0.01/1e5:.1f} | {cost*0.02/1e5:.1f} |")
