# membuat URUTAN_RAKIT (urutan cerita + jeda sebelum klip). naskah v5
B=[("N",0,"Lastri jual gelang ibunya, buat gundulin sepuluh pohon alpukat warisan bapaknya."),("N",.2,"Pak Dul, tetangganya, ketawa."),("D",.12,"Bhapp! Jual emas, buat gundulin pohon!"),("N",.4,"Masalahnya, selama ini buahnya kecil, pahit, nggak pernah laku."),
("N",.32,"Gelangnya laku sepuluh juta. Uangnya habis buat bayar tukang, beli pupuk, sama beli ranting alpukat unggul yang buahnya gede."),("N",.28,"Rantingnya dia tempel ke batang tua, terus dibungkus plastik es lilin. Namanya, grafting."),("N",.25,"Akarnya lama, buahnya baru!"),
("N",.45,"Tapi malamnya, hujan deras. Airnya masuk ke plastik."),("N",.35,"Seminggu kemudian, separuh rantingnya busuk."),("N",.3,"Yang busuk, Lastri ganti satu-satu, sampai tangannya lecet. Kali ini, plastiknya dia ikat lebih rapat."),("N",.4,"Sebulan kemudian, dia buka. Tunasnya keluar!"),
("N",.5,"Tiga tahun kemudian, pohonnya berbuah. Gede-gede!"),("N",.25,"Lastri jual semuanya, dapat enam juta. Padahal, modalnya sepuluh juta. Masih rugi empat juta."),("N",.6,"Tapi, petani lain pada datang. Lihat buahnya gede, mereka pengin punya pohon yang sama."),
("N",.3,"Nah, Lastri dapat ide. Dia tanam biji alpukat."),("N",.22,"Begitu tumbuh, dia potong ranting dari pohonnya sendiri, terus ditempelin ke situ."),("N",.25,"Caranya sama kayak dulu, tapi rantingnya nggak usah beli lagi. Jadi bibit unggul!"),("N",.35,"Satu bibit, dua puluh lima ribu. Setahun, laku dua ribu. Dapat lima puluh juta!"),
("N",.3,"Dipotong biaya, sama nutup rugi kemarin, sisanya empat puluh juta."),("N",.45,"Dari uang itu, gelang ibunya dia beliin lagi. Dia pakein sendiri, ke tangan ibunya."),("N",.6,"Besoknya, Pak Dul datang. Bawa gergaji, sama gelang istrinya."),("D",.35,"Neng, gundulin pohon saya juga."),("N",.45,"Lastri ketawa."),("L",.2,"Bhapp!")]
import re
n=lambda s:re.findall(r"[a-z]+",s.lower()); nas=" ".join(l for l in open("NASKAH_BERSIH.md",encoding="utf8") if l[0] not in "#>"); assert n(nas)==n(" ".join(b[2] for b in B)),"beda dengan naskah"
c={}; o="# URUTAN RAKIT ALPUKAT GUNDUL v5\n| no | kode | jeda sebelum | teks |\n|---|---|---|---|\n"
for i,(s,j,t) in enumerate(B,1): c[s]=c.get(s,0)+1; o+=f"| {i} | {s}{c[s]} | {j:.2f} | {t} |\n"
open("URUTAN_RAKIT_ALPUKAT_GUNDUL.md","w",encoding="utf8").write(o); print(len(B),"klip cocok dengan naskah")
