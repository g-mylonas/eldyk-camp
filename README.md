# ΕΛ.ΔΥ.Κ. 1974 · 3D στρατόπεδο

Στατική σελίδα για https://eldyk.eimarmeni.net (Cloudflare Workers, static assets, χωρίς build step).
Κάθε push στο `main` ανεβαίνει αυτόματα μέσω Cloudflare Workers Builds (`npx wrangler deploy`).
Χτίζεται από το /mnt/project-files/scene/camp με το deploy/build.sh.
Το Claude ανεβάζει από το cloud με push στο main, μόνο όταν το ζητήσει ο Γιώργος.
