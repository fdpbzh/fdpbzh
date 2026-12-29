/* Le dessin et les commandes. La règle du jeu est dans vague.js. */
{
const {DT,HAUTEUR,jet,epais,levre,rompu,lire:lis,touche,tChute,tFerme,clamp,ease,lerp,hasard} = SIM;
const $ = i => document.getElementById(i), boite=$('jeu'), vue=$('c'), vx=vue.getContext('2d',{alpha:false});

/* ---------- la toile : une lumière L et une matière M par pixel, puis quelques teintes tramées ---------- */
const hex=h=>{const n=parseInt(h.slice(1),16);return 0xff000000|(n&255)<<16|(n>>8&255)<<8|n>>16;};
const melange=(a,b,q)=>{ const f=d=>{ const u=a>>>d&255,v=b>>>d&255; return u+(v-u)*q|0; }; return (0xff000000|f(16)<<16|f(8)<<8|f(0))>>>0; };      // a et b : 0xAABBGGRR
const CIEL=0,MER=1,ECUME=2,NAPPE=3,PIERRE=4,SOLEIL=5,PLUME=6,GRIS=7,NOIR=8,BEC=9,ROUGE=10,ENCRE=11,CREUX=12,CHAUD=13,CARAP=14,DECK=15,CRABE=16,ALGUE=17,OR=18,ALERTE=19, BRUT=255;                              // BRUT : la couleur est déjà posée, sans teinte à choisir
const RAMPES=[
  ['#2a1670','#43208a','#6c279c','#9c2e9c','#d03a92','#f2517f','#ff7a5c','#ff9f4e','#ffc65a','#ffe58e','#fff4c4'],
  ['#160c40','#20185a','#272a74','#26468c','#1f649e','#1d84ab','#2ea3b2','#58bfb9','#8fd6c0','#c9e6c4','#ffeec0'],
  ['#5f97bd','#8dbdd3','#b6d9e5','#d3eaf0','#e8f5f8','#f6fcfc','#ffffff','#ffffff'],
  ['#1d2a78','#1f4d96','#2075a8','#3199b2','#58b9b9','#8bd2c0','#c4e2c2','#ffe7b4','#fff8de'],
  ['#231540','#43305f','#6d5270','#977574','#c09c86','#e0c2a0','#f8e4c0'],
  ['#ff6f7e','#ff9152','#ffb347','#ffd45c','#ffee9c','#fffbe0'],
  ['#8f86bd','#b9b0d8','#dcd6ec','#f5f2fb','#ffffff'],
  ['#56608f','#7985ae','#97a4c8','#b3bfd9','#cdd6e8'],
  ['#0f0a26','#1a1238','#2a1f4c'],
  ['#a85a1c','#de8a22','#f9bd2b','#ffd64f'],
  ['#b92c31','#e8402f'],
  ['#1c0f4a','#1c0f4a'],
  ['#120a34','#1a1450','#1f2766','#1f407c','#1f5b90','#23789f'],
  ['#d01f78','#ff3e8c','#ff5fa2','#ff8abf'],
  ['#902010','#a02808','#b02010','#c82010','#c82810','#e03020','#ff5530','#ff8c00','#ffd700','#ffffff','#0a0a0a'],
  ['#4a3a78','#8d78ac','#d3bfcc','#fbeedd','#fffdf4'],
  ['#4e0f24','#821a18','#ab2010','#cc2612','#e83a22','#ff6238','#ffa878'],
  ['#10292f','#17443f','#22604a','#3b8250','#79ab58'],
  ['#ff6f7e','#ff9152','#ffb347','#ffd45c','#ffee9c','#fffbe0'],
  ['#8a0f1c','#c81626','#f0222e','#ff3b36','#ff6a52']
].map(r=>Uint32Array.from(r,hex));
/* ---------- le logo (le fond, le crabe en quatre poses, les lettres) et les cartes de la page d'accueil ---------- */
const LOGO={"l": 221, "h": 158, "fond": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAN0AAACeCAMAAACB1v/qAAABIFBMVEUAAAAmFG44z8j1//sSCjr/9MT/1FySKI3/n05sJ5z/ir//PowdhKv/1uhDIIr/xlr/5Y7QOpLQH3jyUX//elwuo7IfZJ4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADWX6+3AAAAYHRSTlMA/////////////////////////////wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADS2EYuAAALzUlEQVR42t2diXbiuBKGERI4aTShuQl5/0e9WGutsmxsli6fSc8xskqf/tJqkex225khtvtHzDTsXyE7Ent7QoVLYHxTNgLzFUwkfF+0L8Uw4DuyfU0YBHwXtj4yTPgOfPPZ3oevsH3NttfnW872+nxZuK/FlvlemO3znutF5Utsn1/3Xq8o32pwr4gX4b4+17leKzpTk/uMNgzD5532SvLlqMxwn/fb6+Ah4daBi3yvgBfhMtRacC+Cl5UzAG6I9v54SbkbUaSLbGnJPbw5Xg7L4TNcw1DY0s/Pe64n42XlBgMAjSnFe2+8DDdijCAjJYAb75s5OAOKgifj1bAczK1biTGpF/5QTIULGYRqgeo9Ly5DicYfpWyiHZiJyUzJI2f0LLwEl8oT/zOdaCJgfDjhlZyeE5uluyx95DCPTRcQ5mOe0/QKXBneRLzDhE3iPSU2AVwFHMALkD44Hc88Ey81OoKHrYNN4ct0JgXng2MTSgd5QAfTzyeKZ0on+nDxQpdyEUJyGC7lOnTzjalL9xSeHdlu/wa4y6PxwGCQupMqX4ELZkyneqjJjniXoFzM66F0MS5jUcYaxt0JhDsMHXiRLSLlPFJ4p6p6qHh5klLqOBbrAvBq2Sfxbs/H4AxXymWIVTYUvIfRBekut1Jcgo10t59jRceijTcP3RaHjQswwwaWR7a8IF0pS4ygQHcJ/4z/c5htCO/CRpeH0SXpLlC5iFUqfjgsx6uzaUy3JR44ohBGA6JcxAKRtZCOTwxGJS8biifMQgCdye1v0I+lTJKpT9ZoRadAVjv50vZ7q2mhK5hJ2HpsAHhTLpaj2WwQ8Ds0uu9wmUk7/JUvLf139hKvabp5fBTMMsQhu77I6UhyGU98NGAhvGOPi7lwE9llvKbrkr4bbkz+fRvFv4GPPhcz2KZz64VLyeXAtIp2tyvuRHT66MbrgEs1HKwnccSjpjyZcx5C3qbXRx+dxCZkPo/OLqAbASNet4slcEYG1umMnMl8uph9p4sOuviQNCbxkarCiaMYuyfByWMgoEszhU4Xi+Aczx/SyUO0ncATnhToogvFh51FJ8CNz7jZdOGJNp0mHccbFB9zxdPgnFRPborOTtIduui6q7xNp7Qhle7ndi2l06UbU/58g2uOiwk6EW4n0mW4brVF6YyoHcRbh06VbrdTtVM8C4GH6aovHp+d2u3m0/Fz2SMc/yjXr/JMLD29TejSbSscd6dwgo8dux+Qm9J10oXAHK1Fd9Tpqi/5Cws/wBQXYo27OdKVB2bS/f0ruhakO8oZrE7Xkk6lEx6qzU6nQ9ItpBMD0y2RrknX3ezc+W+6kHSi20k6IxRpYWDuHFvpu4l6FaRzGQ72KZN0cniY+dKtRSe6NhhuFp30JSKLPJg0MDfoPohVrePwDNic+/m4XfypAsdywoEJEkt+Q+7hkhJ8jCse5tW1A7NJRy3DSXRWgnPnZPUpna7A/Yh0gk/nFtPtRDixXq0V2IJ0kK7kv0w7Ga89lM+h663XWrOidG5KO7Fgog+3myXdB5i3ReWrciWB7UALz3LpmnQf3S5ixEzOMdt0x6P0ubWdTeIsSxd6q5l0Ic9GWWU6fvygqo16TOh5aJvJoiO6+tnZKZ4bPtDLS3h3IR0b7XTPCh2WjhwHmUdH3s3eTWdm0Il457Ms3TRdrQycoyxpi+4/YmiWSXYOi2v2jOWZEDibPyh0gmdAJxTLyfdn0lU4wTm7Hz4RnBK69AGormfTsQJ/nBXPpkUnVIhkI935Q/exNd3oWqGzE3T/ddGZAmel9jKPbqyMP8RS8uCB3HfZNX9Euofo/kxZbo6pAvmniU4urkZndTqW/4fqmtUSoGMV1WAL6j2JTi5q6gJVvPohGl9YFqljPqvaSdW0iI5nBOj+zKKrWZHhk4S2naDTpNPn0U4MKUm6XFrFQyM0FelAPgluf7PxKTk83M4sobNKLYnSNegU8ZB0db1B6CLb3me6zsBsL/CClxOyUrPsdml2/BPHHzgBOpAQ0tWECW4fvMh5GcH1qYPOSjlZne7UR3cqbchyOEq3L9I16WbBieLFupQy0unOQjaV7tSkq3D7OPnWK1y4PU1Hy8XZTrDZaXTVKh2RDs9fShGZdJaXSKzwNpyCdzpJGel0Z75aAlV+mqKbkk4tUmszE+5Z/q9ldXsr1KvwoWTpo5xeWBSl2xZJVz6ZLtIkXN2Snc7oLHkWTgWic4EGwGl0AM6Fh20vWw+dK7UtZxMzspxOIqOAsnQ5JxyXt3HTCuGhFmkSLm1aooiiARczGsvspBBMPPtqTMAS2oW+5oSkc1dnesx1wuU92amMrleRjpFVQJYR1NYRuNilmD461w9Xt5z1bEa40UgiDS3x5XEepL9mKzlh6dy1VdG4SL3nTtGOM81ktOOxlKkmaaEBPFjaK6SLQzqULtF12ZxDw82Mxi1pUqjItm+bLfvOITmiSxpZKt31qpdiXoPr5QsHFHBAiWw+G8JDizdGh+E4XUZCobnosL4iPxLvasBqjFgpgCd0MTkR70pHg9y4r1SvNX8JJ5MeiaezATqD74D1jUwXpasOruGtMYGbc1R4Hu+IF2KOw9U43DM4z7pFX412KTn7+OWVFNImI808CT2b7ljgUEvDLLG+LZYOMIh0PtGRrh8KVmp0M/GOFC6WB0qHe/k9H9Ea0oEANKi9hqkB9LIBnclHKvZy3FXprMUJsEC+RiDEFr+fUwSz+w3pongYzktw6M4+3amkzsPGZWlzLdODfHpd6Ln8JnTOEDiDq3dPZ8WVtyAF6Yw0fWZDqErXPghwT2wa6p5IhztUEHB5GPbesEmcN9L0oCXdFnQO+8vtXoXbC9NfjxoXHhIthVClW58uisdGbhqXvM8xqQ2h+aklHIZMD/xjpUvb1vtWfyl3qKkDhHB8fiPCWQVuezoRzopwaKHH5nAYxMPcYCo4Hd3sW8yeDAYWCyDAlfmFlyeoGK52rxjObC1dFM8DNiydZXOYZqtET+KnDKXzYMjcCi6eRYUDFugdrRX7E7VVSh3/jUGDi7VqNqVzdIYLt4j2OhztXz2Wju004bEnZlfmA5v9+oCCRwc/vGpgcJ4qKY/ZtwTWKnDF8W5DukDl8I4I2XswvPZZmKKSC30omc0Zd+eew8ydCWWwzbo5B3YfaKdPF0jS8p7A1VoVu/KV8WS4yubQxIbB4c5GyAK3WHWXb/0/BuK0uERsv2T3QYTbG0rnpRY7QlG4Df+YC51PMzb3+0vWNyIcpfMqXKxV5VilX3nFJ8QlZvslS1MrDgBeaGK8r3VO/eUh4yCbBop1f/2KlYblzEalgys5q8yfhYFkb+DXraS3TmVq4TaVLm0VJDZNOmERQZawLAHbrwVvkUqFrDlQyLOOiPf7K0knNrq9BCfN5ySwtNU4/W2Se+LSG4I3IR2dr3XDQS484V72zqQrLlF/XvE06ejGCVlC8I0VCYzKtur8hU79PX6fZZrS4W7IWvwm2rLPGRhEW5+NSSfhkbGupCY7DgyOvZnmdxnauvNOYYCiPYsiXV5IeGFdIb+4Fd4Obigb61LS5J3jCWPd7UO8/Jl6bzuJtv5ygcalE/Hk8Y0uf14MjXcpeb1AOk4rLtnzQ3egbcnGpIuTd9Kz2Fp+eXvPz2R7DBrvUkZHAp7aorwRlqtt1fyD0ETpymaLb3V2edamvtfpDUi3ewych19sbsZbOd9h5HHtJdA06SbxDGqHHWzocIB5DJoqXXlz6YV9fzQ8z43HR6nWlE7CM129TJdoj0CLdJJ0cIdjv9gwmXEPZoN0aTTgGzjzohAeLnsqGXzB5b12vHaRYv7Ow5drvuDyjM2Ky7AuLq8dK3Uv8Fev1+N6Dtk01f1cZvGB2ZX/QrldyOUVLuMeS2ZWVcurWOaeQ85rcS0Uq0HFudzDQ9EuwUJnE7u43IO7j7lU3k8yiVgPH6i916m8ZqbzexHuaaN0+b1hfiFEH9UzuHbKb0VbYOt862Obt/1rE70AlfoltVkQL0vV9S2gN2W6n2/3PvZPQAD7P2EVwJIT/lwiAAAAAElFTkSuQmCC", "crabe": [162, 1, 59, 49, "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADsAAADECAMAAAAWP6lNAAAAkFBMVEUAAAAmFG777t0RCjerIBCCGhj/X6LoOiLMJhKNeKwqH0z//fXTv8z/YjhODyT/PowAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABFlsWOAAAAMHRSTlMA////////////////////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAsqWH7AAAD0ElEQVR42u3YDW/bIBCAYTBg4thx//+/Hdwdnz4wSVRNqkDT2i1+AsZp+sZCzPErQ8ovaAPLAWkti5vPWVHFPWL72kuwkn+oh4NljlHhsTZ9IdWXYyRayzwQKFitL6cMa7H+8YgDgq84rdX6amElfuJkEbkDFX6FVWl2Wv+/Nls1Iv/37vHFpi1TgHWyAQXrv40rljTIIqYrmFuYXtEBMo11XSusLa1JhTVL4z1cm2hXHGnVCvZL67i9xsDOG0uC7BrGli6nSk+O22rM6+WvqbUPeRrjnypBoGnDHVbx2R+45/YBw+DY95Z1GK2b4FEOhPu6t6jDcK38gZl7gYVFZ9bT6jXiZy6pH5qmXiPeNuYHGXeMpkvYLWZ3f4Jlqd/h8zwjicOdrjHHuu8/bmzMigM9dTlwp47D71abgnVnXEn3by/RtqjAvXIHm2JovcNwu7XJBhVEl8wdx7EsWi8wtiaFV7E5F6B4sIdLtLhexb9DL9EiRLkUkypeLp75WXSaspCyI2lKv6/VlCRVSz7LiRnJUZDPJ87spsxtR4ooAeNidbooAHkJ9BnGUp9lT8JLKceXtQJU/G8p3gbYk4RLuQ1MmU+cn2MG1W1IZIyWKkcgTlywYRjfpAo3KDOs1JuQ3tY/chme0fuH21t81d4DlLVS3iwo9nMzvUfau5net+19TW/1Tnszp2tH21vM9p7tPdt7tvds79nes71ne/+lmhTNmhyl6lPK38m93YjOnVzq2B592UZO0tm0NEQLUt3q2JYOJcolYWzgRgTTg5a3oWMvlzBUbJ9W95/zBMZVIVXVpwtqxbyBiwSGn9FEyxStM7ZOYJXRKkWzjOUTWASbteglY/kEliLL2EuKBkzXPktgg8JUFbtmO06HElYYzm7fjfEZK7FjOxlbNPALGhhjFppFFim6Fa8DFTqWLnWZwHcZS7hs4NSxKUW5jA0NzGdsmpgvO7aBoyXcyFimgaljnT3WlLGNN9JrAxtMYD9xp0W5Bi47tknJmrKA845tU7B1A7tsirnVoaGBM7hQbyGVbUo2hmwZpNs9Pc+MVrmlOtQH9BmXyEyq2r8jYwNzUvZlamBOtulSxDcjVU9iFPoLuhRXtCOJhqAsLuiNFFFCQB/Dq73E91Dq8/b5jqzi+y2Z25GPFxwe/XjRsNvghwQuvt8v7zK+P+nnPL0/6ucPE/rXb3v/p/aW37T3h7Z7z1WK325vzbe3HGjvRsj2biGPtre4a2/up7C8DTze3sz959H2pvi+a2/Jtbf4or3FbO/Z3rO9Z3vP9p7tPdt7tvfN+AeCH2NkuATzIgAAAABJRU5ErkJggg=="], "lettres": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAN0AAACeAgMAAADLZudLAAAADFBMVEUAAAD///8AAAAAAADI23cLAAAABHRSTlMA/wAADQtSdwAAAg1JREFUeNrtVjGu5CAMfUGkp9jchyOkmDnlTJEjcJ/ZIn2Q2AIIBgzztc1KK78mkPDsZ2xMAIFAIBAIBALBP8aSHg+8/oa47gA+Lo9wW9ksEN55lMcAoAAAOwBsxN4zPW3r51ERE+UBwKT3+zy0REx2F2Jf18sKdkJcAVwjy2hEa0I0AA5X1nwOJjoAeJFFKq4JOIlhj8Z8xlmkqDj09LMD2aURVG8WCHlgmnB9iUHFr2dxNU5DaDza8XI7lUp9tYb9hLh8PQETj2FEOOvE6CJOkU0NrVVdv/JMjD3Or3k0bakUw6ZNkCmyWI96khTfrrma1uHqqGOVWCqVSXJW1HwyK4CjknrW22L5/K870aA6X/Fg+0H+f0/Sse23opOLIhH5sgrt5radY1QA72H5Wp5oa1muqgDachLRTavL0DI0Y6m3FRuauP28yE+u9XflqMlt8XHNYj/RryuTd+eIkazPrz1nWv8/JY6E1cJVQNtNOm/HDz2GJn0Xvh/2W9GSL/TNkkrXjEfmjrEhJtWxW6eYcnO9ctOdMVWqO9TVzuSf0lVlyDCH1/NnJ3q0S29c8z3Z3UQPwPwaN/F75lbaMOP1sFqq6XrhWdq4yyKflXBVnFNH71GhHoSYCMFFwy5NLHeFXXRzrqpjhnsWZg6hckvLp/jNZSNvevdruj3kz10gEAgEAoFAIBAIBP8J/gCne4cQVeK+wgAAAABJRU5ErkJggg=="}, CARTES={"n": [10, 18, 8, 6], "noms": [[104, 40, "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGgAAAAoBAMAAADgaqL+AAAAMFBMVEUAAAAmFG7/uYoSCjr/elz/++gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABg8Cq7AAAAEHRSTlMA//////8AAAAAAAAAAAAALD5QaQAAA1FJREFUeNqVlUFrHEcQhb/uLdAa5GQWcgu2Wn0LhLC5hFwmOxbzswP5BYMrWNeYNTnsHhymZEw8ESp1Dj27qxg5oL4MTHfVe/WqXzU8cYUG5KlBDRD/d/cRIOmaLyGtgBXjI6naN+FxpLACusfAguhdfIgUvrYjTA/a8+sRuNgsgsM9ixOjZVhOAGEpV8NuV3a7n/dTTbcMU80mm738tF+cqpBf3k1AaPoXr+u/959q0Kp/uZ8gnF+9UMr7T+EY0/ub738zWMlzgGIrGEeA8M3zMhqsXilA+TALEegH9esAQVooYNiRuc9fBRgtxbnN/TBvNq1SDMjlKHOHXTZhBVBG4izESv4CWzJN4XykmJyV268+njFNAN/9fjZZWML0z5IpNx6r+i2MUCI4GO2BVFhB2BZDOuk7OiyDRmZKI91MBVDs5baj0LCikQ5ptR20FuUsgHA+UiYZscvdsxuY5KzcjjJiyNXbZ9Je/11MdnB3Vm6bYU8EmrZSKtFJRqGFe2kpSDv0tHpHh8+EB2AxA91dvcYuy/7bcWncYGwUk1bZTTcw3QDYq71d7qo1mhbMB0pEIRkC0iuFVgEBE4CCwh/MflIKgCUHjZEW2gFMlBHuoKqJUAg1KAhYLowRBSehoDDSUuajCjFbyYmuOrdpKZE0khxA76tbRlBMKA6S80WCDpWPodJTLBFhW7uwbSnjOJKEQsnpKluBaxyDTQGIQQAGktwfr6UBmZITHdcGHV5AQMwjEHFKdHTbHgwN5JzZdqiYF1wMBd3ABk1AbDpAuRedgUq+qFffnA2AbnCgN6hAxFpSaNqTD2DuvBja0dtBGdDkh7nnNPLhYr7whqZhGADZ4BgjlZQrQ6T2OzMQZHPwaTk5tRiadA0eo6vDMLclArxrNlaz0XT4aRZ6jA6DJpITE7mao3ZSDI81v6F5AEi6ds2kASK6ThHyzEEA+mJo9oPgdUUfiOgaMu7zKK4SR6Af7VBivDtCkojJnZxB0SrE3Msf/1wDrtkVWPywpbJjsQYGFmtwhYWfBrhErzFH5Phg2Dl4bRkPYhDSsFbi/NOPxYKuXecuf/52LNZvIabD3mL92KnPljh5m075/D88vvTu1oJdn/Lu1mKeFgPA+qkB/wLSQJONeQK1FQAAAABJRU5ErkJggg=="], [114, 38, "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAHIAAAAmBAMAAADq7NKvAAAAMFBMVEUAAAAmFG5f4Ngdn7ASCjr///8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAC1OiNdAAAAEHRSTlMA//////8AAAAAAAAAAAAALD5QaQAAA5dJREFUeNqdlcFv5TQQxn+OLfoqkDaWAMFlQf0HapEDF/LqrvJnP6QcuD5h0J6DF63UIFHF1ZYlZR2bg9Py2rJsxVwSjTMz33zfOCN4mmlguucRT4oTNTwMFU8M7IBdDgdO9ZTIWtk90O3+s6a+l7i4VOsK2kO41SMmHuUStK40aesDt7xfW2y65+P8IFn3IzBxsxnn+XHNWpdHt3/5oKhQezKAJZgDzqrbVqjRGvYsD9EucE1GuQNta7FGCtpOCKhNIMtH3OaFQEuWaK1rQS2UrSsAXXduT91171E3WFCOYH4CRN2JunVIQGzUJXlWlxfzeD7y19s7WJsZ1EezmnJsx/zus7E7OXn++nJWE7MC6m5xpR9whNP+jm8BYNyCah2h2Xd7yAssBFOBUHsHAUu+GylRI+q6szUgsSyOLBe1X6Hboqc42kCe1UTgbMzvLo5ntJi1YBrnmXRycQWg/hjPRmC+ynHK8xcVyAxQuHOEBbRQViu71v++AFmscjmQFbSAqwATICgHiwLoOur2Je2tfnVbZu9lS7CwcO0InZBQffXbJs9nYwE7d/uL736dcpyIR8wzHF8xzczHeSROhBc305fHb9IkIV2dj0FNMKuJoC7h4tsx/7kJeROMR3xylGfM70fwzNwcv8mYkEyYKhDKQQuZhUxLBgcrg0UtadxWa/3akxJ4lE+ycJvnKwicj8Qph+MsuJ6IU373uUe/uPn4clQZOA3I0wBkfvmmgtoSFJQBa9f3lrwQTA94EmoL4CF5AJKkOgDbknGwcA1O1+e6XDKg23oSkG7n0ptYwUJWbi2pyFidtNYon2Rcvx48yXvwniF5SJK+oraEFggtmaSDelUyJ7zpobZ4IHmZGGQa8Ba8iVTgyqVVr3QwwBZvb3spzaUhDV4aM2AMRnmSpKcSirzVz7TekqSzKJ/w4EtiMMMAHmmQNMiGtJ5UJP2p5zV4vMGzLeBKL+VKNI1sDJGGCM6uJwpIpFTQmZ+/9kku4BloIgANYCD2ytKrVnkgAlVti1C36PDGDIM0lJKs1zz2RHbEPlGYQ+FXmZKk79KARIIp0Er6HbYHWJdDEYvKePBNInkT6Q2YSNMcVNvt7l7vmZKJQWJcQScb6JUl/mDjv/4GZRpodmWXGYdBIk0snUci9Ozes9eMK2ARyu4bdt3ahrLvDVkxWog9gCoy9bYQEncfWKXxjoCKHnrimujD1vMPAR3/y/4GE0DSSCZDxAkAAAAASUVORK5CYII="], [119, 36, "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAHcAAAAkBAMAAABBDbjgAAAAMFBMVEUAAAAmFG7/T5cSCjrAH4b/1ugAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAArC/KzAAAAEHRSTlMA//////8AAAAAAAAAAAAALD5QaQAAA1pJREFUeNqdlUFvGzcQhT9SBCIBdbyL9hD0YpookKsKHdIUWWtT7M8OUP8BwoPaZ0XIxWrQdGnXQNaAZtnDrty0VhohcyT4+OZ9XM4aDqkScnq8bA/UYvasm4O0DWx/fWztDtJGmJivadvQRGBrH/f8ZXHRRDIk/6AqytIUFMVD26aAdq+xi+S0czHHpAIoMG7LZMw1BabdvsTLTU42c9rfTztTGHP/zdkP4d3ZZuk3ZmTianizx9p8d0RrPfRraEv3ivPXl8r84u6oPXEjE42fiaxkemDt6u25qy5BIAuVDFdliiYC+RHP4zTe5ir0rooTKiE7wGmSbJkApftANqTT652qnM3ui640HWY2za/C6s+bpdBvW+DFBtrp9gkf1xaMq8ipbUfjoqQACmNcXWAzxNgYJxkqEkloc50r7upiAuVSdjxnnSkNM/dLCO/ONkvpOvv89ylc//R2mmZ3bX652T7JXXfjrnkhnYGyHHiygmyo3ZvXAun47ii3aTJfQUn+8SJhir+OSEVO7gggtxbjyPRrWLmmMa65ighQoySP4qEFSZ6ailyTvBJCCMlbUBz0654qRqqow1cnqc4WyrUFh4O1EwQnJxYbALXDRm3Ynq+bCE4gK5AKJ/QY+hWukg8FrpIAEEMPgAS1I8+rmpjJFQlqMnWuSPW6aGqaSjKhWd4GVFDLbxpBLTJh4Jk32yfpvrvJLzfphtTduGu2tx9p//i5vS/f8n3XxffPLvL15lTfP797xsWpbizY3LYJV2WbHXeCI+NQqLaWcNJCtD4S0Wg9FmG9RC2CHXhmVOhRKqh2PG+T9wIa8ZZI8HgbvKIkxCvYHc8MuBqBT3lajVEIEAjDIoJxgzF25AngKgkhhLB7GOIVDzagQgBQQYEMKOCKZnveqJAW5jgF9HKuEuRpXAw856MbECdzYXy5EiJgiVdNextayEkjolGs4t1grABEGICNQ1Oj1WF6DjzxkShE67GeB54MwIYDHsozTEPnZQ6RABHrV54AAgkJCuydMDYMQZzVCAQIq8CIBeMeku6dTGMcix+0n/AUyOgQa2/JeK6ZzEcmC1BZDF2ab+cxxAN+JosdjsU/uydPsf7LYovsUP6Hp3KA876azP991med/5fnV9VkcciuvwFQ3LBq8v8TnQAAAABJRU5ErkJggg=="], [116, 37, "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAHQAAAAlBAMAAABhZtBGAAAAMFBMVEUAAAAmFG7/1FwSCjr/n07/+9AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABkPgZdAAAAEHRSTlMA//////8AAAAAAAAAAAAALD5QaQAAA4lJREFUeNqdlc9rHDcYhh9pBDsGN9YECqWHoKqnpIcuGNJSPOzYzJ/dg/8BNUrqc7yUwmyK29G2bjMb/Fk9aP1jU5KaiDkMkl7eV48+SfBpTVnMJ0ot6IfObXZNTWcfKlXYHdM2PsS1aRqwvdoxjcn9r1Q1gFUm7PQKH15rY29J9n2vbLsLqcua6gNetZqK0pyEYfh+uc7v3t4N763ZnH/A1fadBbCmDcCpIbn7SyXdD2x3MIRTBzSmjUBGdrdU4PpW2jTK3me/3ZE2MqYx0WUtN9iUtV2+29cGuvv0Y9aA7SMjGU2EiGoai6VTRNq4xaTq3r96vppu8u7P2JzD3siIP3j86HKW8qQsqM3+yavnv87SmqlImz4MeTXdSmd1+mpA7c/y5FGcL1YT9Z458U9Wixd59d3qaEiuKi6/A9xKm+Ph3Wcr1KxOjGvLuM5H/ty0L4bV1Qi8YWAqa7UtOe2U2c1v33G9/MlgQqCNkFoSl0CGClD7I+l4ldyq4N3M6pSXoPbq4eKHJ+fTrM7kqxG4GvNmtnnaNOckXUxHEzPLpkE1jbId24oACWed7QBaRnL2KacOAr2qQO2P+apdJRTUe9At1wwXbyeq2aaGfPHPGkh/Pbl4evDs798yj2EwB4MB28Z0HDPmyPCj6YhmezRwyxFlxWgHL50sEolr+hG6KqFRJmZOSbRnIdCGcCXkklY7yN5nB5I5S5wB/UjkMonW2Jbk84iJAn0EOhJZwyO0K5eXQMcCFph+BCETXcXemqk5SOQa8kCq0zpP3xy8eavqcUwcT/Js+vmLamKifPHz1fBl0FYrQ9Zgug4w5BNvfDJEh+3B9ImYJJOhFDJBoifgxCBAaI5fKPLX8DJJhkVClBl78ogYYgUgQiCA+wX/2heayf9h/rz8lhAOZZEAk0RDZgQkViBIBBdwSzwOPIK2J55ruyAjGEwqQKKL5YBK1BK0CxG0xmvvgQBENAmWJklHdJkMJpFEAy4iIWrncBrtvcOXs7wNrgHMgrMyvRQ20QloCRHt0B68u4+p+GqgXyTJREfJEgiaiODQ3iEg8QaThLv72Lg4HykMXz1CitYJEOe+YJrHrXr3GjdagKAlaMEF/OtC/qaMJSLhfdFWiguAu166UGk0vpAHiHOJH3tSqvlrCrrA4U1veMjjpwXvPQJS+FHIP+jdrOZAqOYBOPxowv9IOXxgwPfbv4J0utPibtWLAAAAAElFTkSuQmCC"]], "f": ["cartes/cpoint.webp?v=7de494af", "cartes/wowbay.webp?v=7de494af", "cartes/scary.webp?v=7de494af", "cartes/shack.webp?v=7de494af"], "c": ["#ff9a6b", "#38cfc8", "#ff4f97", "#ffd45c"]};
/* ---------- les quatre spots, dans l'ordre de SIM.SPOTS, et leur lumière ---------- */
/* ech : à quelle distance on filme. Plus la vague est énorme, plus on recule, et le crabe devient tout petit. fuite : comment la crête descend devant lui, [où ça commence, sur combien de mètres, ce qui reste] :
   un pic s'effondre vite dans la passe, un point break file tout droit. dos : pareil sur l'accueil, vu de face, [ce qu'elle perd, sur combien de mètres] */
const SPOTS=[
  {nom:'C Point',dit:'une petite gauche qui n\'en finit pas',lum:'aube',ech:1.22,fuite:[8,42,.62],dos:[.24,34]},
  {nom:'Wow Bay',dit:'une grosse droite, rapide et très longue',lum:'jour',ech:.92,fuite:[24,90,.94],dos:[.05,60]},
  {nom:'Scary Scary',dit:'une gauche qui grossit, le plus gros tube est au bout',lum:'couchant',ech:.98,fuite:[8,55,.84],dos:[.14,44]},
  {nom:'Crab Shack',dit:'gauche ou droite, un énorme tube et c\'est fini',lum:'orage',ech:.88,fuite:[5,28,.40],dos:[.55,24]}
];
/* soleil : [hauteur au-dessus de l'horizon, rayon, halo, largeur du reflet]. ciel : [clarté en haut, ce qu'elle gagne jusqu'à l'horizon, courbe]. nuage : [force, seuil]. galet : la couleur du jour sur les pierres */
const LUMIERES={
  couchant:{soleil:[15,17,.24,1],ciel:[.06,.72,1.35],nuage:[.55,.60],galet:[1,1,1],eau:[0xff9a7a2c,0xff5a2838]},
  aube:{soleil:[5,12,.20,.8],ciel:[.04,.78,1.15],nuage:[.62,.56],galet:[.96,1.0,1.10],eau:[0xffa8863c,0xff604030],r:{
    0:['#31498f','#4a63a6','#6a7fba','#8d99c9','#b0aed2','#d2bcd2','#eec5c8','#fbd2bb','#fee0b8','#fff0cf','#fffbea'], 1:['#12304f','#17456a','#1d5d80','#277693','#3a8fa3','#57a8b0','#7dc0bc','#a5d3c6','#cbe2cf','#ecebd4','#fff4dc'],
    2:['#6d9fc0','#97c0d4','#bcdae6','#d8ebf0','#ebf5f7','#f8fcfb','#ffffff','#ffffff'], 3:['#1d4a6e','#276584','#347f98','#4f9aa9','#77b4b8','#a3cdc6','#cfe3d2','#f4eed6','#fffaea'], 5:['#ff9f8a','#ffb898','#ffd0a8','#ffe4bc','#fff2d6','#fffdf4']}},
  jour:{soleil:[62,8,.10,.55],ciel:[.02,.80,1.6],nuage:[.95,.60],galet:[1.10,1.16,1.10],eau:[0xffa89a30,0xff786a4a],r:{
    0:['#1f6fc4','#2a82d2','#3a95dc','#53a8e4','#70bbea','#8fcdf0','#aedcf4','#c9e8f7','#dff2fa','#f0f9fd','#ffffff'], 1:['#063a5c','#08507a','#0a6a94','#0d86a8','#14a2b6','#2dbcc0','#58d0c8','#8be0d2','#b9ecdd','#ddf6ea','#ffffff'],
    2:['#6fb0cc','#9accdd','#c0e1ea','#dbeff3','#eef8f9','#fafdfd','#ffffff','#ffffff'], 3:['#0a5a84','#0c7a9c','#1c98ae','#3fb6be','#74cfcc','#a8e2da','#d2f1e6','#f0fbf4','#ffffff'], 5:['#ffeaa8','#fff0ba','#fff6d0','#fffae2','#fffdf2','#ffffff']}},
  orage:{soleil:[0,0,0,0],ciel:[.02,.80,2.6],nuage:[.62,.50],galet:[.74,.84,.86],eau:[0xff6a5c28,0xff44382c],pluie:1,r:{
    0:['#161d2a','#1f2835','#2a3542','#36444f','#44535b','#56666a','#6d7c78','#8a9684','#abb090','#ccc99e','#ebe4bc'], 1:['#0a191f','#0f272c','#153739','#1c4a4a','#275f5c','#38776f','#529184','#76ab9b','#a1c5b5','#cadbcc','#eef4e6'],
    2:['#4d6e78','#7596a0','#9db8be','#bed1d3','#d8e4e3','#ebf2f0','#f8fbf9','#ffffff'], 3:['#123036','#1b4648','#28605e','#3d7c76','#5d9a90','#88b6aa','#b4cfc2','#dbe7da','#f6faf0'], 5:['#cfd9b0','#dfe4c0','#ebeed2','#f4f5e4','#fafbf2','#ffffff']}},
  lune:{soleil:[58,11,.17,.95],ciel:[.02,.58,1.5],nuage:[.34,.60],galet:[.44,.56,.88],eau:[0xff6a4620,0xff402818],etoiles:1,cratere:1,r:{
    0:['#050a20','#081130','#0c1a42','#122654','#1a3468','#25467c','#345a90','#4c74a6','#6f95bf','#9dbbd8','#d4e4f2'], 1:['#030818','#06102a','#0a1c3e','#0f2b54','#163e6c','#215585','#35709c','#558db4','#80adc9','#b2cee0','#e6f2fa'],
    2:['#33557f','#5077a0','#7398bc','#98b7d2','#bcd2e4','#d9e7f2','#eff6fb','#ffffff'], 3:['#0a1c40','#12305c','#1d4878','#326592','#5285ac','#7da6c4','#abc7dc','#d4e4f0','#f4fafe'], 5:['#8fa9c8','#b4c8dd','#d3e0ec','#e8eff5','#f6f9fb','#ffffff']}}
};
const RBASE=RAMPES.slice(); for(const n in LUMIERES) for(const m in LUMIERES[n].r||{}) LUMIERES[n].r[m]=Uint32Array.from(LUMIERES[n].r[m],hex);
let AM=LUMIERES.couchant, etoiles=[], eclair={t:9,x:0,p:3,tonne:0};
let ZO=1;                                                                     // la distance à laquelle on filme, celle du spot
function lumiere(n){ AM=LUMIERES[n]; for(const m of [CIEL,MER,ECUME,NAPPE,SOLEIL]) RAMPES[m]=AM.r&&AM.r[m]||RBASE[m]; const [a,b,c]=AM.galet, f=(v,k)=>Math.min(255,v*k)|0; for(let i=0;i<PLAGE.length;i++){ const q=PLAGE0[i]; PLAGE[i]=(0xff000000|f(q>>>16&255,c)<<16|f(q>>>8&255,b)<<8|f(q&255,a))>>>0; } semeEtoiles(); }
function semeEtoiles(){ etoiles=[]; if(!AM.etoiles) return; const h=hasard(77); for(let i=0;i<150;i++){ const g=h(); etoiles.push([h(),Math.pow(h(),1.2)*.9,g>.93?2:g>.6?1:0,h()*6.3]); } }
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
let W=0,H=0,E=2,L,M,img,buf; const toile=document.createElement('canvas'), cx=toile.getContext('2d',{willReadFrequently:false});
let tourne=false, menu=true; const tourne0=()=>innerWidth<innerHeight;
function cadre(){ if(!tourne0()&&!$('tourne').hidden) $('tourne').hidden=true; if(!$('demande').hidden) return;                                         // toujours couché ; sur un téléphone tenu debout, c'est l'image qui se couche
  const vw=innerWidth,vh=innerHeight,st=boite.style; tourne=!menu&&vw<vh; document.documentElement.classList.toggle('debout',vw<vh);
  if(menu){ st.width=vw+'px'; st.height=vh+'px'; st.left=st.top=0; st.transform='none'; return; }
  const g=tourne?vh:vw, p=tourne?vw:vh, l=Math.min(g,p*2.3); st.width=l+'px'; st.height=p+'px';
  if(tourne){ st.left=vw+'px'; st.top=(vh-l)/2+'px'; st.transform='rotate(90deg)'; } else { st.left=(vw-l)/2+'px'; st.top=0; st.transform='none'; }
}
const pt=e=>tourne?{x:e.clientY-boite.offsetTop,y:innerWidth-e.clientX}:{x:e.clientX-boite.offsetLeft,y:e.clientY};
function taille(){
  const w=boite.clientWidth,h=boite.clientHeight; if(!w||!h) return;
  E=Math.max(1,Math.round(Math.min(w,h)/192)); W=Math.ceil(w/E); H=Math.ceil(h/E);
  for(const c of [vue,toile]){ c.width=W; c.height=H; } vue.style.width=W*E+'px'; vue.style.height=H*E+'px'; vx.imageSmoothingEnabled=cx.imageSmoothingEnabled=false;
  L=new Float32Array(W*H); M=new Uint8Array(W*H); img=cx.createImageData(W,H); buf=new Uint32Array(img.data.buffer); vc.width=W; vc.height=H; vimg=vcx.createImageData(W,H); vbuf=new Uint32Array(vimg.data.buffer);
}

/* bruits doux qui se répètent tous les 128 */
const grain=(graine,f0,nb)=>{ const B=new Float32Array(16384),r=hasard(graine); let f=f0,a=1;
  for(let o=0;o<nb;o++,f*=2,a*=.55){ const g=Array.from({length:f*f},()=>r());
    for(let y=0;y<128;y++)for(let x=0;x<128;x++){ const u=x/128*f,v=y/128*f,i=u|0,j=v|0,s=ease(u-i),t=ease(v-j),G=(p,q)=>g[(q%f)*f+p%f];
      B[y*128+x]+=a*lerp(lerp(G(i,j),G(i+1,j),s),lerp(G(i,j+1),G(i+1,j+1),s),t); } }
  let mi=9,ma=-9; for(const v of B){mi=Math.min(mi,v);ma=Math.max(ma,v);} return B.map(v=>(v-mi)/(ma-mi)); };
const GB=grain(7,8,4), GF=grain(11,32,2), br=(x,y)=>GB[(y&127)<<7|x&127], fi=(x,y)=>GF[(y&127)<<7|x&127];
/* les mêmes bruits, fondus d'un point à l'autre : pour les gros plans */
const fondu=G=>(x,y)=>{ const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=(j&127)<<7,b=(j+1&127)<<7,p=i&127,q=i+1&127,h=G[a|p],m=G[b|p]; return (h+(G[a|q]-h)*u)*(1-v)+(m+(G[b|q]-m)*u)*v; };
const brNet=br, fiNet=fi, brDoux=fondu(GB), fiDoux=fondu(GF);

/* ---------- état ---------- */
let S,attendue=null,ENL=null,T=0,parts=[],finT=0,sortieT=-9,jeuNo=0,bal=null,Cx=0,spot=2,prochain=null,notes=SPOTS.map(()=>[]), versMenu=null;
try{ const q=JSON.parse(localStorage.getItem('cv_points45')); if(Array.isArray(q)&&q.length>=SPOTS.length) notes=q.slice(0,SPOTS.length).map(l=>l.filter(v=>v>0&&v<1e6).slice(0,1)); const z=localStorage.getItem('cv_spot'); if(z!==null&&SPOTS[z]) spot=+z; }catch(e){}
const fr=s=>String(s).replace(/\B(?=(\d{3})+$)/g,'\u202f'), mot=$('mot'); let motFin=0;
function invite(){ const v=$('tourne'); v.hidden=!tourne||!matchMedia('(pointer:coarse)').matches; clearTimeout(invite.t); if(!v.hidden) invite.t=setTimeout(()=>{ v.hidden=true; },3600); }      // le téléphone est resté debout : on montre qu'il faut le tourner
function dire(t,d=1.6){ mot.className=S&&S.phase==='vague'?'jeu':S&&(S.phase==='attente'||S.phase==='fin')?'pres':''; if(t&&t.html) mot.innerHTML=t.html; else mot.textContent=t; mot.style.opacity=t?1:0; motFin=T+d; }
function nouvelle(){ garde=0; caisse=null; allume_=[-9,-9]; $('bonus').hidden=true; boite.classList.remove('compte','bilan'); if(versMenu!==null){ const q=menu; menu=versMenu; versMenu=null; if(q!==menu){ cadre(); taille(); placer(); if(!menu) invite(); } } attendue=ENL=null; if(prochain!==null){ spot=prochain; prochain=null; try{ localStorage.setItem('cv_spot',spot); }catch(e){} } ZO=SPOTS[spot].ech; if(AM!==LUMIERES[SPOTS[spot].lum]) lumiere(SPOTS[spot].lum); S=SIM.creer((Math.random()*4294967296)>>>0,spot); jeuNo++; parts=[]; volants=[]; trace=[]; gerbes=[]; arcs=[]; sortieT=-9; Cx=0; EV=EVf=0; $('rec').textContent=''; accueilTxt(true); if(menu) dire(''); else dire({html:esc(SPOTS[spot].dit)+'<br><b>'+(SIM.SPOTS[spot].dir?'touche l\'écran pour partir':'touche le côté où tu veux partir')+'</b>'},1e9); eclats=[]; }


/* la petite plage de galets, au premier plan quand la vague est finie. Chaque pierre est posée une par une, avec sa roche, son volume, le trait qui la cerne et son ombre sur la voisine.
   Une bande qui se raccorde sur elle-même ; les pierres grossissent en venant vers nous. */
const PLW=768, PLH=64, PLAGE=new Uint32Array(PLW*PLH);
{ const r=hasard(907), R7=[['#3b3862','#625f86','#8e8ca8','#b3b1c2','#d3d2d8','#f0efec'],['#2f3563','#4f5a88','#7683a6','#9faabf','#c5cdd8','#e8eeec'],['#55507c','#8c86a6','#bcb6c6','#dcd7db','#f1eee9','#fffef6'],['#46365a','#7a5f6c','#a98a82','#cdb099','#e6cfb0','#f9ecd0'],['#4e3560','#8a6078','#ba8c8e','#d8b0a4','#edcfbe','#fdebdc'],['#20224c','#363a66','#52587f','#757c9c','#9ca3b8','#c8cfd6'],['#2f4058','#50687a','#7a948f','#a2b6a4','#c8d3b8','#ebf0d6']], CHOIX=[0,0,1,2,2,2,2,3,3,3,3,4,4,4,6,1];
  const soir=h=>{ const q=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)), l=[1.04,.90,.90]; return (0xff000000|(q[2]*l[2])<<16|(q[1]*l[1])<<8|Math.min(255,q[0]*l[0]))>>>0; }, T7=R7.map(R=>R.map(soir)), FD=['#4a4474','#6a6290','#9088a8'].map(soir);
  for(let i=0;i<PLAGE.length;i++){ const g=r(); PLAGE[i]=FD[g<.55?0:g<.88?1:2]; }
  const P=[], C=12, GR=new Map(), cle2=(x,y)=>((x%(PLW/C|0)+(PLW/C|0))%(PLW/C|0))*64+y, larg=y=>1.9+4.6*Math.pow(clamp(y/40,0,1.2),1.1);
  for(const [ech,nb] of [[1.45,260],[1.05,1500],[.72,4200],[.46,9000],[.32,9000]]) for(let n=0;n<nb;n++){ const y=r()*(PLH+4)-2, a=larg(y)*ech*(.86+.3*r()), p={x:r()*PLW,y,a,b:a*(.58+.26*r()),t:(r()-.5)*1.3,w:r()*6,f:CHOIX[r()*16|0],z:r()}, cx=p.x/C|0, cy=Math.floor(p.y/C)+2; let libre=true;
    for(let u=-1;u<=1&&libre;u++)for(let v=-1;v<=1&&libre;v++) for(const o of GR.get(cle2(cx+u,cy+v))||[]){ let dx=Math.abs(p.x-o.x); dx=Math.min(dx,PLW-dx); if(Math.hypot(dx/(p.a+o.a),(p.y-o.y)/(p.b+o.b))<.88){ libre=false; break; } } if(!libre) continue;
    const k=cle2(cx,cy); (GR.get(k)||GR.set(k,[]).get(k)).push(p); P.push(p); }
  P.sort((a,b)=>a.y-b.y);
  for(const p of P){ const R=Math.ceil(p.a*1.15)+2, c=Math.cos(p.t),n=Math.sin(p.t), F=T7[p.f]; for(let y=Math.floor(p.y-R);y<=p.y+R+1;y++){ if(y<0||y>=PLH) continue; for(let x=Math.floor(p.x-R);x<=p.x+R+1;x++){ const e=y*PLW+((x%PLW)+PLW)%PLW, dx=x+.5-p.x,dy=y+.5-p.y,u=(dx*c+dy*n)/p.a,w=(-dx*n+dy*c)/p.b,an=Math.atan2(w,u),q=Math.sqrt(u*u+w*w)/(1+.07*Math.sin(an*2+p.w)+.05*Math.sin(an*3+p.w*2.3));      // jamais un ovale parfait
      if(q>1){ const u3=((dx-.7)*c+(dy-1.1)*n)/p.a,w3=(-(dx-.7)*n+(dy-1.1)*c)/p.b; if(u3*u3+w3*w3<1.05) PLAGE[e]=FD[0]; continue; }
      const fl=Math.pow(q,1.7), nx=Math.cos(an+p.t)*fl, ny=Math.sin(an+p.t)*fl, li=-nx*.42-ny*.70+Math.sqrt(Math.max(.05,1-fl*fl))*.54, g=ALEAT(x,y); let v=.30+li*.66+(p.z-.5)*.16+(g-.5)*(p.f===0||p.f===3?.20:.07); if((1-q)*p.b<.60&&p.a>2.2) v=Math.min(v,.14+Math.max(0,li)*.20);
      PLAGE[e]=F[clamp((v*6+(BAYER[(y&3)*4+(x&3)]-.5)*.7)|0,0,5)]; } } }
}
const PLAGE0=PLAGE.slice();      // les pierres au couchant ; chaque lumière les repeint
function ALEAT(x,y){ let h=Math.imul(x*374761393+y*668265263,1274126177); h=(h^h>>>13)>>>0; return (h%1024)/1024; }

const TEINTES={}, teinte=h=>TEINTES[h]||(TEINTES[h]=hex(h)>>>0);

/* =====================================================================================
   AU RAS DE L'EAU : la vague vue de la plage, bien à plat, sans perspective.
   ===================================================================================== */
const VEX=2.75, ANCRE=.17, LEV0=.48; let SC=10.3,Yh=80,YB=133,YF=133,EV=0;                             // YF : le pied de la vague sans arrondi. C'est lui qui place la crête, sinon elle tremble en avançant
function poser(){ const k=H/195; SC=10.3*k*ZO; Yh=Math.round(H*.415)+EV; YB=YF=Math.round(H*.685)+EV; }
/* la vague qu'on dessine : v, son heure t, sa levée lv. pic : vue de face, elle lève au milieu et déroule des deux côtés. sens : -1 quand toute l'image sera retournée (il part de l'autre côté) ; le ciel et l'eau, eux, ne se retournent pas. ech : sa taille par rapport au jeu */
const VU={v:null,t:0,lv:1,pic:false,sens:1,ech:1,suivie:false,voile:1,m:0,fin:0,eau:0,lave:0};      // eau : jusqu'où elle est montée sur les galets, lave : ce qu'elle a mouillé en se retirant ; fin : depuis combien de temps la mousse avance vers la plage
const N0=v=>1.8-1.8*v.v0;                                                     // là où commence la course, pour que l'eau ait déjà le même dessin
/* le pic : combien de temps après son sommet la lèvre jette, X mètres à côté. Tout le milieu bascule presque ensemble, puis ça déroule ; un côté va plus vite que l'autre, avec ses propres sections */
const penche=v=>Math.sin(v.ph[0]*3.1), ondule=(X,v)=>.075*Math.sin(X*.34+v.ph[0])+.022*Math.sin(X*.95+v.ph[1]);
const heurePic=(X,v)=>{ const D=v.sp.dir, w=v.taille>1.15?11:9.5; if(D){ X*=D; if(X<0) return -(Math.sqrt(X*X+16)-4)/10.5+ondule(X,v)-ondule(0,v); } return (Math.sqrt(X*X+w*w)-w)/(9.2*(1+.13*penche(v)*Math.tanh(X/7)))+ondule(X,v)-ondule(0,v); };
const dome=(X,v)=>{ const D=v.sp.dir, [p,l]=SPOTS[spot].dos; if(D) X*=D; return 1-(D&&X<0?.30*ease(-X/30):p*ease(Math.abs(X)/(l*(1-.26*penche(v)*Math.tanh(X/6)))))+.022*Math.sin(X*.31+v.ph[1])*Math.min(1,Math.abs(X)/8); };      // sa ligne de crête : un dos rond, jamais tout à fait pareil des deux côtés
/* quand il décolle, l'image monte avec lui : tout ce qui vole déjà descend d'autant à l'écran */
let EVf=0; function regarde(dt){ const R=S.ride, but=S.phase==='vague'?(clamp(R.y-1.02,0,.6)*.66+clamp(R.y-1.62,0,1.2)*1.04)*HAUTEUR*VEX*10.3*ZO*(1+.7*Math.max(0,.9-ZO))*H/195*lis(R.v.h,R.D-R.u):0, a=EV; EVf+=(but-EVf)*(1-Math.exp(-dt*(but>EVf?12:6))); EV=Math.round(EVf); const q=EV-a; if(q){ for(const l of [gerbes,arcs,parts,volants,eclats]) for(const o of l) o.y+=q; for(const m of R.v.mou) if(m.chute) m.chute.Y+=q; } }
/* au départ il est au milieu de l'écran, comme sur l'accueil ; l'image glisse vers sa place en deux secondes, sans coupure */
const depart=R=>R.te<1.9?1-ease(R.te/1.9):0;
const camera=dt=>{ const R=S.ride; if(!R) return; const but=R.D-clamp(R.u,1.5,26)+(S.phase==='vague'?(R.vp-21)/6-6.2*ease((-R.u-2)/10):0), c=but+W*(.5-ANCRE)/SC; if(R.cam===undefined){ R.cx0=R.D-R.u; R.cam=c-R.vp/6; R.ecart=R.cx0-R.cam; } else R.cam+=(c-R.cam)*(1-Math.exp(-dt*6)); Cx=R.cam+R.ecart*depart(R); };
/* une onde au large est basse ; elle se dresse en touchant le sable */
const leve=()=>{ const t=S.ride.t; return t<0?lerp(LEV0,1,ease((t+SIM.APPROCHE)/(SIM.APPROCHE-.25))):1; };
const epaule=x=>{ const [a,l,m]=SPOTS[spot].fuite; return 1-(1-m)*ease((x-a)/l); };      // la crête, x mètres devant l'endroit où ça casse
const hDe=d=>lis(S.ride.v.h,d)*leve()*epaule(d-S.ride.D);
const xDe=d=>W/2+(d-Cx)*SC, yDe=(d,q)=>YB-q*HAUTEUR*VEX*SC*hDe(d);
function put(i,l,m){ L[i]=l; M[i]=m; }

function fond(accueil){                                                      // accueil : on est au large, le soleil est au milieu
  const R=S.ride, k=H/195, {sens}=VU, dcx=accueil?0:Cx-R.cx0, g0=accueil?1:depart(R), sx0=W*.76-dcx*.03, [SH,SR,SA,SE]=AM.soleil, sx=lerp(sx0,SH>30?W*.715:W/2,g0), [C0,C1,C2]=AM.ciel, [N1,N2]=AM.nuage, foudre=eclair.t<.34?(eclair.t<.07||eclair.t>.13?.30:.10)*(1-eclair.t/.34):0, sy=Yh-SH*k, sr=SR*k, pan=dcx*SC, z0=YB-Yh, zm=accueil?accueil.zm:ZO; const sable=accueil?0:ease((R.t-R.v.clos-.2)/3.2), flux=Math.sin(T*1.15)*2.6*k+Math.sin(T*.7+1)*1.4*k+(accueil?0:VU.eau), glisse=Math.round(pan*1.35), ys=H*(1.03-.205*sable);      // flux : l'eau qui monte et qui descend dans les galets
  for(let y=0;y<H;y++){ const o=y*W, cache=accueil?()=>false:C=>C.age<=.5&&y>=C.top+3&&y<YB;   // ce que la vague cache n'est pas dessiné
    if(y<Yh){ const g=y/Yh, gp=Math.pow(g,C2), dy2=(y-sy)*(y-sy);
      for(let x=0;x<W;x++){ if(cache(COL[x])) continue; const dx=x-sx,d2=dx*dx+dy2, n=br((W/2+(x-W/2+dcx*.17)*sens)*.30+T*.25+40,y*1.7), bande=n>N2?(n-N2)*N1:0;
        if(d2<sr*sr) put(o+x,AM.cratere?.98-.09*(y-sy)/sr-(br((x-sx)*4.2/k+30,(y-sy)*4.2/k+9)>.56?.22:0):1-(y-sy+sr)/(2*sr)*.85,SOLEIL); else put(o+x,C0+C1*gp+bande*g+(d2<sr*sr*20?SA*(1-Math.sqrt(d2)/(sr*4.5)):0)+foudre*(.5+n),CIEL); }
      continue; }
    const p=(y-Yh)/z0, zo=p<1?.30+.70*p:1+.42*(p-1), za=60/(p+.10), t=T*1.1;
    for(let x=0;x<W;x++){ if(y<YB&&cache(COL[x])) continue; const xw=((x-W/2)/zo/zm+pan/zm)*sens, X=xw*.46, i=o+x;
      if(sable>0&&y>ys-9*k){ const X2=((x+glisse)%PLW+PLW)%PLW, bord=ys+(br(X2*.33+7,3)-.5)*9*k, z=y-bord, eau=z-(3.5*k+flux+(br(X2*.7+T*.8,40)-.5)*7*k);      // bord : où commencent les pierres ; eau : jusqu'où la mer lèche
        if(z>0){ const c=PLAGE[Math.min(PLH-1,(z/k*1.02)|0)*PLW+X2];
          if(eau<0){ if(eau>-2.2*k&&fi(X2*2.1+T*3,y*2.3)>.26){ put(i,.80+.2*fi(X2*3,y*3),ECUME); continue; } if(fi(X2*1.7-T*2,y*1.9+T)>.80){ put(i,.62,ECUME); continue; } buf[i]=melange(c,AM.eau[0],.46); M[i]=BRUT; continue; }      // sous un doigt d'eau
          buf[i]=(z<9*k+4*k*Math.sin(X2*.05)||VU.lave>0)&&eau<7*k+VU.lave?melange(c,AM.eau[1],.26):c; M[i]=BRUT; continue; } }      // encore mouillés, plus sombres
      const v=clamp((fi(X+t,za*2.2+t*.5)+fi(X+51-t,za*2.2+37-t*.5)-1)*.78+.5,0,1);
      let l=.58+(sable>0?.13*sable*ease((y-ys+20*k)/(18*k)):0)-.20*Math.min(1,p*1.1)+(v-.5)*.16+(br(xw*.17+30,za*1.1)-.5)*.12, m=MER;
      const e=SE?Math.abs(x-sx)/((17*k+(y-Yh)*.24)*SE):2; if(e<1&&v>.43+.34*e){ m=SOLEIL; l=.25+.75*(1-e)*(1-.35*Math.min(1,p)); }
      if(p>1&&m===MER){ const f=fi(xw*.62,za*3.1+9); if(f>.34){ const e=f*.6+br(xw*.55+70,za*1.6)*.4; if(e>.60) l+=(e-.60)*1.5; } }                       // des traînées d'écume posées sur l'eau : ce sont elles qui donnent la vitesse
      put(i,l,m); } }
  for(const [ex,ey,g,ph] of etoiles){ const x=ex*W|0,y=ey*Yh|0,i=y*W+x; if(M[i]!==CIEL||x<1||x>W-2||y<1) continue; const l=.45+.25*g+.22*Math.sin(T*(1.2+g)+ph); put(i,l,PLUME); if(g>1&&l>.9) for(const q of [i-1,i+1,i-W,i+W]) if(M[q]===CIEL) put(q,L[q]+.22,CIEL); }
}
/* l'orage : la pluie poussée par le vent, et de temps en temps un éclair sur l'horizon */
function orage(dt){ const k=H/195, E=eclair; E.t+=dt; if(E.t>E.p){ E.t=0; E.p=5+Math.random()*7; E.x=W*(.12+.76*Math.random()); E.g=Math.random()*1e9|0; E.tonne=.9+Math.random()*1.4; }
  if(E.tonne>0&&E.t>E.tonne){ bruit(150,45,2.6,.34); E.tonne=0; }
  if(E.t<.24&&(E.t<.07||E.t>.13)){ const h=hasard(E.g); let x=E.x; const pose=(x,y)=>{ const X=x|0; for(const q of [0,1]) if(X+q>=0&&X+q<W&&M[y*W+X+q]===CIEL) put(y*W+X+q,1,PLUME); }; for(let y=0,v=0;y<Yh;y++){ if(y%5===0) v=(h()-.5)*2.6; x+=v; pose(x,y); if(h()<.035){ let z=x,w=(h()<.5?-1:1)*(.8+h()); for(let j=0;j<16*k&&y+j<Yh;j++){ z+=w+(h()-.5); pose(z,y+j); } } } }
  for(let i=0;i<W*.24;i++){ const h=ALEAT(i,11), v=(330+190*ALEAT(i,5))*k, l=(5+7*h)*k, y=(ALEAT(i,3)*4096+T*v)%(H+40)-20, x=((ALEAT(i,7)*4096+ALEAT(i,2)*3-T*v*.26)%(W+40)+W+40)%(W+40)-20; for(let j=0;j<l;j++){ const X=Math.round(x-j*.26),Y=Math.round(y+j); if(X<0||Y<0||X>=W||Y>=H) continue; const e=Y*W+X; if(M[e]===BRUT) buf[e]=melange(buf[e],0xffd0c8b8,.35); else if(M[e]!==ENCRE&&M[e]!==NOIR) L[e]=Math.min(1,L[e]+.13+.10*h); } } }

/* La mousse. Deux images calculées une fois, qui se raccordent sur elles-mêmes (16 m de côté), qu'on fait ensuite glisser :
   - les bouillons : des boules d'écume de toutes les tailles, éclairées par le soleil qui est derrière, avec de l'ombre dans les creux
   - la dentelle : le filet blanc que la vague laisse sur l'eau. Chaque point est rangé de 0 à 1 : garder ce qui est sous 0,3, c'est couvrir 30 % de l'eau */
const TX=256, TM=16, BUL=new Float32Array(TX*TX), BUH=new Float32Array(TX*TX), DENT=new Float32Array(TX*TX), TETE=new Float32Array(TX), BUL2=new Float32Array(128*128), BUH2=new Float32Array(128*128);
{ const r=hasard(41), P=[], G=n=>{ const g=Float32Array.from({length:n*n},r); return (x,y)=>{ x*=n/TX; y*=n/TX; const X=Math.floor(x),Y=Math.floor(y),u=ease(x-X),v=ease(y-Y),A=((Y%n+n)%n)*n,B=(((Y+1)%n+n)%n)*n,C=(X%n+n)%n,D=((X+1)%n+n)%n; return lerp(lerp(g[A+C],g[A+D],u),lerp(g[B+C],g[B+D],u),v)-.5; }; }, n1=G(16),n2=G(16),n3=G(48),n4=G(48);
  for(let i=0;i<170;i++) P.push([r()*TX,r()*TX,(.55+.95*r()*r())*TM,0,.62]); for(let i=0;i<620;i++) P.push([r()*TX,r()*TX,(.16+.30*r()*r())*TM,6+9*r(),.75]); for(let i=0;i<2600;i++) P.push([r()*TX,r()*TX,(.045+.07*r())*TM,10+12*r(),1]);
  const HB=new Float32Array(TX*TX), LB=new Float32Array(TX*TX);
  for(const [px,py,a,z,e] of P) for(let y=Math.floor(py-a*e);y<=py+a*e;y++) for(let x=Math.floor(px-a);x<=px+a;x++){ const u=(x+.5-px)/a,v=(y+.5-py)/(a*e),q=u*u+v*v; if(q>=1) continue; const n=Math.sqrt(1-q), h=z+a*n*.8, i=(y&255)*TX+(x&255); if(h>HB[i]){ HB[i]=h; LB[i]=clamp(.80-.70*Math.max(0,v+.10)*(1.15-.35*n)-.16*u*Math.abs(u)+.12*Math.max(0,-v),0,1); } }
  for(let y=0;y<TX;y++)for(let x=0;x<TX;x++){ const X=Math.round(x+26*n1(x,y)+9*n3(x,y)), Y=Math.round(y+22*n2(x,y)+8*n4(x,y)), j=(Y&255)*TX+(X&255), i=y*TX+x; BUH[i]=HB[j]; BUL[i]=LB[j]; }      // les boules sont tordues par le courant : il ne reste rien de rond
  const tri=Float32Array.from(BUH).sort(); for(let i=0;i<BUH.length;i++){ let a=0,b=tri.length; while(a<b){ const m=a+b>>1; if(tri[m]<BUH[i]) a=m+1; else b=m; } BUH[i]=a/tri.length; BUL[i]*=.34+.66*ease(BUH[i]/.30); }      // la hauteur, rangée elle aussi de 0 à 1 ; dans les creux, il fait sombre
  for(let y=0;y<128;y++)for(let x=0;x<128;x++){ let h=0,l=0; for(let v=0;v<2;v++)for(let u=0;u<2;u++){ const i=(y*2+v)*TX+x*2+u; h+=BUH[i]/4; l+=BUL[i]/4; } BUH2[y*128+x]=h; BUL2[y*128+x]=l; }      // les mêmes, deux fois plus petits, pour quand la vague est loin
  const mailles=(n,s)=>{ const c=TX/n, G=[]; for(let j=0;j<n*n;j++) G.push([r(),r()]); return (x,y)=>{ x/=c; y/=c; const X=Math.floor(x),Y=Math.floor(y); let a=9,b=9; for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){ const g=G[((Y+v+n)%n)*n+(X+u+n)%n], d=Math.hypot(X+u+g[0]-x,Y+v+g[1]-y); if(d<a){ b=a; a=d; } else if(d<b) b=d; } return (b-a)*s; }; };
  const A=mailles(11,1), B=mailles(27,.8), V=[]; for(let y=0;y<TX;y++)for(let x=0;x<TX;x++){ const X=x+7*Math.sin(y*6.2832/64+1)+4*Math.sin(y*6.2832/32), Y=y+6*Math.sin(x*6.2832/64)+3*Math.sin(x*6.2832/32+2); V.push(Math.min(A((X+TX)%TX,(Y+TX)%TX),.05+B((X+TX)%TX,(Y+TX)%TX))+.05*r()); }
  const o=V.map((v,i)=>i).sort((a,b)=>V[a]-V[b]); o.forEach((i,k)=>{ DENT[i]=k/V.length; });
  for(let i=0;i<70;i++){ const c=r()*TX,a=(.35+.75*r()*r())*TM,z=r()*.15; for(let x=Math.floor(c-a);x<=c+a;x++){ const q=(x+.5-c)/a; if(q*q<1) TETE[x&255]=Math.max(TETE[x&255],(z+Math.sqrt(1-q*q))*a/(1.1*TM)); } } }
const tex=(t,u,v)=>t[((v*TM&255)<<8)+(u*TM&255)], tete=d=>Math.max(TETE[(d*TM+T*9)&255]*(.55+.9*brDoux(d*1.7+5,T*1.1)),TETE[(d*TM*1.4-T*7+90)&255]*(.35+.8*brDoux(d*2.1+60,T*1.4)));      // tete : le haut de la mousse, des bosses qui poussent et qui retombent
const COL=[];
const VENTRE=Float32Array.from({length:258},(_,i)=>Math.sin(Math.PI*Math.pow(Math.min(1,i/256),.8)));      // le creux de la face, de bas en haut
function colonnes(){
  const {v,t,lv,pic,suivie,sens,m:pris}=VU, R=S.ride, debut=!pic&&R.te<1.1?1-ease(R.te/1.1):0, h0=pic?grandeur(v)*v.base*lerp(PETITE,1,pris):0, cote=pic?3.6*Math.sin(v.ph[1]*2.3)*(1-pris):0;      // cote : le sommet du pic n'est jamais pile au milieu de l'image
  for(let x=0;x<W;x++){ const C=COL[x]||(COL[x]={}), dx=(x-W/2)/SC, X=pic?dx*sens-cote:0, ad=pic?0:Math.max(0,dx+Cx), cc=pic?lerp(1,lis(v.c,0),pris*.999):lis(v.c,ad), hh=pic?h0*lerp(dome(X,v),epaule(dx+1.8),pris):lis(v.h,ad)*epaule(dx+Cx-R.D), s=pic?lis(v.x,8):lis(v.x,ad), tf=tChute(cc,hh), tc=pic?tFerme(cc,hh,1,s):SIM.vie(v,dx+Cx,cc,hh,s);
    let a=pic?t-heurePic(X,v):R.t-SIM.heure(v,dx+Cx); if(debut) a=lerp(a,R.t-heurePic((dx+Cx-R.D+R.u)*sens,v),debut);      // les premiers instants, c'est encore le pic qu'on vient de quitter
    const d=pic?dx*(suivie?1:sens)+N0(v):dx+Cx;
    const nu=(.72*br(d*7.5,T*3.5)+.28*fi(d*8,T*5))-.5, age=a-tc, dresse=ease(1+a/2.3), kf=clamp(a/tf,0,1), j=jet(s), ep=epais(s);
    let cr=a<0?.82+.18*dresse:1; if(a>0) cr-=.04*ease(kf);                                             // une seule ligne : l'épaule descend doucement vers le large, sans bosse
    /* la mousse : la lèvre frappe l'eau et tout explose d'un coup, plus haut que la vague ; ça reste haut une petite seconde, puis ça retombe */
    const b=a-tf; let mo=0; if(b>0){ const m=1-Math.min(1,b/(.17+.42*Math.pow(br(d*5.2+31,T*1.6+5),1.5))), v2=clamp(1-b/.9,0,1);
      mo=(1-m*m)*(1.04+.30*s+.50*(br(d*2.6+7,3+T*.3)-.5))*lerp(1,.70,ease((b-.32)/.85))*lerp(1,.50,ease((b-1.0)/1.6))*(1+nu*.24*v2+(fi(d*7.5,T*2.4+9)-.5)*.62*v2+ease((b-.25)/.7)*(clamp(4.8/(HAUTEUR*VEX*hh*lv),.2,1)*(.58*tete(d)-.24+.34*(br(d*5.5+3,T*3.2)-.5))+.80*(brDoux(d*.62+11,T*.42)-.5))); }
    if(pic&&b>0) mo*=lerp(.78,.62,ease((b-.4)/1.2));                                                        // de loin, la mousse monte moins haut
    if(VU.fin>0) mo*=lerp(1,.27,ease(VU.fin/2.7))*(1-.62*ease((VU.fin-3.3)/1.5));                            // tout a fermé : la mousse s'affaisse en avançant vers la plage
    { const f=tc-tf, b0=Math.min(.2,f*.35), b1=Math.min(.32,f-b0); if(b>b0) cr=lerp(cr,Math.min(cr,mo),ease((b-b0)/b1)); }                                                 // la vague s'affaisse sous sa propre mousse
    if(age>0){ cr=mo; if(pic) cr*=1-.66*ease((age-.35)/2.6); else if(S.phase==='fin'&&!VU.fin) cr*=1-.95*ease((age-1.8)/5); }
    C.d=d; C.a=a; C.use=pic?.52*clamp((age-2.2)/3.2+(br(d*.55+3,v.ph[2])-.5)*.5*ease((age-2.2)/1.2),0,1):VU.fin>4?clamp((VU.fin-4.3)/2.1+(br(d*.55+3,v.ph[2])-.5)*.5*ease((VU.fin-4.3)/.8),0,1):0; C.cc=cc; C.tf=tf; C.tc=tc; C.bas=touche(cc); C.nu=nu; C.age=age; C.dresse=dresse; C.cr=cr; C.plein=HAUTEUR*VEX*SC*hh*lv; C.top=YF-C.plein*cr;
    /* la lèvre naît à la hauteur j, pas à la crête : un pli de lumière qui s'ouvre vers le haut et vers le bas */
    const nait=C.nait=ease(1+a/(.38+.30*s)), E=C.E=a<0?lerp(j,1-ep,nait):levre(kf,C.bas,1-ep)+nu*.028*Math.min(1,kf*2); C.F=a<0?lerp(j,cr,nait):cr; C.ep=ep; C.kf=kf; C.b=b; C.mo=age>0?cr:mo;
    C.s=s; C.j=j; } }
function face(){
  const {voile}=VU; for(let x=0;x<W;x++){ const C=COL[x], {d,a,s,tf,j,E,nait,dresse,age}=C;
    if(age>.5) continue; const y0=Math.max(0,C.top|0), w=ease((a+.50)/.70), xr=(a/tf-.62)/.66, cv=.05+(.12+.11*s)*dresse, gv=.45+.55*dresse, jv=256/j, om=(.10+.10*s)*(.35*dresse+.65*nait), pli=a<0&&dresse>.02, parti=clamp(a/.18,0,1);
    for(let y=y0+(age>0?2:0),fin=Math.min(YB,H);y<fin;y++){ const q=(YF-y)/C.plein, i=y*W+x, g=(fi(d*10+q*q*13,q*11-T*6)-.5)*.20+(br(d*4.5+q*q*9,q*15-T*5)-.5)*.17;
      let l=.42-cv*VENTRE[q<j?q*jv|0:256]+g*gv;
      if(q>.64) l+=(q-.64)*(.55+1.0*dresse);                                                  // le soleil à travers la crête
      if(pli){ const e=(q-j)*28, h=1-e*e*.2; if(h>0) l+=.16*dresse*h*h; if(q<E){ const z=(E-q)*10; if(z<5) l-=om/(1+z+z*z*.7); } }      // le pli à la hauteur j, l'ombre qu'il porte dessous
      if(w>0){ const yr=(q-.42)/.50, ray=Math.sqrt(xr*xr+yr*yr), ang=Math.atan2(yr,xr);            // dans le tube : des filets d'eau qui montent et s'enroulent autour du trou
        let z=.05+.27*ease((ray-.30)/.85)+(fi(ray*15,ang*2.4-T*1.5)-.5)*.15+(br(ray*7+20,ang*3-T*1.2)-.5)*.08; if(q<.10) z+=(.10-q)*1.4;
        if(a>0) z-=.13*parti*clamp(1-(E-q)/.14,0,1); l=lerp(l,z,parti<1?w*lerp(ease((E-q)/.10),1,parti):w); }
      if(q<.80&&a<tf){ const fil=.62*fi(d*9.5+q*5,q*5-T*2.2+20)+.38*br(d*5+q*3,q*6-T*2+50); if(fil>.56) l+=(fil-.56)*.78*(1-.55*w)*(1-ease((q-.45)/.35)); }                         // des filets d'écume aspirés dans la face
      if(q<.13) l=lerp(.40,l,lerp(q/.13,1,w*.7)); if(voile<1){ if(M[i]===SOLEIL) continue; l=lerp(L[i],l,voile); }      // au loin, l'air estompe les lignes de houle
      put(i,l,MER); } }
}
/* le pied de la vague : la face s'étale dans l'eau plate, l'eau plate remonte dans la face, sans ligne droite entre les deux */
let RA=new Float32Array(0), RM=new Uint8Array(0);
function raccord(){
  const k=H/195*VU.ech, h=Math.max(2,Math.round(17*k)), n=2*h; if(YB+h>H) return; if(RA.length<n*W){ RA=new Float32Array(n*W); RM=new Uint8Array(n*W); }
  RA.set(L.subarray((YB-h)*W,(YB+h)*W)); RM.set(M.subarray((YB-h)*W,(YB+h)*W));
  for(let x=0;x<W;x++){ const C=COL[x]; if(C.age>.5) continue; const d=C.d, on=(brDoux(d*3.1,T*.55+3)-.5)*15*k+(fiDoux(d*2.6+20,T*.8)-.5)*6*k, tub=ease((C.a+.5)/.7);
    for(let j=0;j<n;j++){ const i=(YB-h+j)*W+x; if(M[i]===BRUT) break; const w=ease(clamp(.5+(j-h-on-2*k)/(1.5*h),0,1)), mi=n-1-j;
      const f=j<h?RA[j*W+x]:RA[Math.max(0,h-3-((j-h)*.55|0))*W+x], g=j>=h?RA[j*W+x]:RM[mi*W+x]===MER?RA[mi*W+x]:.40;      // chacune prolonge l'autre en miroir
      if(M[i]===SOLEIL){ if(w>.62) continue; M[i]=MER; L[i]=lerp(f,.46,w); continue; }
      L[i]=lerp(f,g,w)-.05*(1-tub)*Math.exp(-Math.pow((j-h-on)/(5*k),2)); } }
}
/* La traînée : la vague avance, l'écume qu'elle a brassée reste posée sur l'eau. Pleine juste derrière elle, puis elle se troue, il reste un filet, puis plus rien. o : l'âge, en secondes */
function depose(i,o,u,w,x,y){
  if(M[i]===BRUT) return; const cov=.97*Math.exp(-Math.max(0,o-.15)/2.0)*(.62+.76*br(u*.9+17,w*.8)); if(cov<.035) return; const b=BAYER[(y&3)*4+(x&3)], z=tex(DENT,u+.22*Math.sin(w*1.1+T*.6),w)+(b-.5)*.05;
  if(z<cov){ const l=1-.42*z/cov-.05*o; if(o<1.5+.8*b) put(i,clamp(l,.45,1),ECUME); else put(i,clamp(l*.98-.03*(o-2),.5,.96),NAPPE); }
  else if(M[i]===MER) L[i]+=.20*Math.exp(-o/1.6)*(1.1-z);                       // entre les mailles, l'eau est encore pleine de bulles
  else if(o<1.2&&b<.6){ M[i]=NAPPE; L[i]=.66; } }
/* sur l'accueil : chaque ligne de l'image est un endroit de la mer, on sait quand chaque vague y est passée, donc depuis combien de temps l'écume y est */
function traine(V,y0,yc,SC0){
  const D=yc-y0; for(const {v,q} of V){ if(q<JETTE+.3) continue; if(!v.casse){ v.casse=new Float32Array(281); const h=v.taille*v.base*PETITE; for(let i=0;i<281;i++){ const X=(i-140)*.5; v.casse[i]=heurePic(X,v)+tChute(1,h*dome(X,v)); } }
    const cote=3.6*Math.sin(v.ph[1]*2.3); for(let y=Math.max(0,Math.ceil(y0+D));y<H;y++){ const e=(y-y0)/D, qy=(-.085+Math.sqrt(.007225+.0044*(1-1/e)))/.0022, o=q-qy; if(o<.04) break; if(o>7) continue; const t=(qy-JETTE)*LENT, la=(q-JETTE)*LENT-.30, w=11*Math.log(e)+v.ph[0]*3, pas=1/(SC0*e);
      for(let x=0,dx=-W/2*pas;x<W;x++,dx+=pas){ const X=dx*VU.sens-cote, n=v.casse[clamp((X*2+140.5)|0,0,280)]; if(la<n||t-n<.5*br(dx*2.2,w)-.55) continue; depose(y*W+x,o,dx*.72,w,x,y); } } } }
/* pendant la vague : derrière la mousse, vers le large, entre son sommet et l'horizon */
function traineJeu(YB0,SC0){
  const R=S.ride, f=VU.fin, p1=(YB-Yh)/(YB0-Yh), av=g=>1+.84*ease(g/5.1), apres=S.phase==='fin'&&S.issue!=='fini'?(S.t-S.tFin)*.9:0; if(!f) R.fige=T; R.bas=Math.max(R.bas||0,YB);      // f : elle file vers la plage, l'eau derrière ne bouge plus ; chaque ligne a l'âge du moment où la mousse y est passée
  for(let y=Yh+2;y<(f?Math.min(H,R.bas):YB);y++){ const p=(y-Yh)/(YB0-Yh), recul=15*(1/p-(f?1:1/p1)); let o; if(!f) o=recul/6.5+apres; else if(p<1) o=(f+recul/6.5)*.62; else { let a=0,b=5.1; if(av(b)<p) continue; for(let i=0;i<9;i++){ const m=(a+b)/2; if(av(m)<p) a=m; else b=m; } o=(f-b)*.62; } if(o<.04||o>7) continue; const zo=1/(SC0*(.30+.70*p)), w=(recul-3.2*R.fige)*.36, vu=f?0:recul/6.5+.35;
    for(let x=0;x<W;x++){ const C=COL[x]; if(!f&&(y>=C.top+2||C.b<vu)) continue; depose(y*W+x,o,(x-W/2)*zo+Cx,w,x,y); } } }
function rideau(){
  for(let x=0;x<W;x++){ const C=COL[x], {d,a,tf,tc,bas,cr,plein,top,nu,age}=C; if(a<-1.1) continue;
    /* le vent de terre arrache un voile d'embruns à la crête */
    if(a<1.0){ const f=ease(1+a/1.1)*(a>0?1-a:1)*Math.min(1,plein/60), mh=9*f; for(let e=1;e<mh;e++){ const y=(top-e)|0; if(y>=0&&.55*fi(d*7+T*5+e*1.5,e*3+T*2)+.45*br(d*9+T*7,e*2)>.44+.42*e/mh) put(y*W+x,.86,ECUME); } }
    if(C.nait<=.02) continue;
    const kk=C.kf, bord=C.E, ht=C.F, x2=clamp((a-tf)/(tc-tf),0,1);
    if(age<0){ const gras=plein*C.ep*(1+.10*kk), blanc=a<0?.4+1.0*C.nait:1.4+.8*Math.min(1,kk*2);
      for(let y=Math.max(0,(a<0?YF-plein*ht:top)|0);y<YB;y++){ const q=(YF-y)/plein, i=y*W+x; if(q<bord) break; const ep=(q-bord)*plein, st=.6*fi(d*14,ep*.22)+.4*br(d*10,ep*.5);
        if(kk<1&&ep<blanc&&(a>-.12||BAYER[(y&3)*4+(x&3)]<C.nait*1.3)){ put(i,.96,ECUME); continue; }
        let l; if(kk<1&&ep<gras) l=.86-.40*Math.pow(ep/gras,.8)+(st-.5)*.24;                       // la lèvre : une masse épaisse, le bas pris par le soleil
        else l=.40+(st-.5)*.44+(q>.80?(q-.80)*2.0:0);
        if(a<0&&BAYER[(y&3)*4+(x&3)]>C.nait*1.5) continue;
        put(i,l,NAPPE); } }
    if(C.b>0){ const petit=SC<13*H/195, bh=petit?BUH2:BUH, bl=petit?BUL2:BUL, tm=petit?8:16, mq=petit?127:255, dq=petit?7:8, b=C.b, haut=Math.max(.03,C.mo), pied=bas*(1-Math.pow(clamp(b/(.10+.52*bas),0,1),.75))-.02-ease((b-.06-.45*bas)/.12), ks=SC/10.3, pos=Math.min(1,b*3+.2), choc=clamp(1-b/.55,0,1), fr=.10+.22*choc, vieux=ease((b-.5)/1.2),
        lang=(2+7*brDoux(d*1.5+11,T*.6)+9*TETE[(d*TM*1.2+T*5+40)&255]*(.5+brDoux(d*2+70,T*.9)))*ks, bs=YF+lang*pos, chute=T*1.55, chute2=T*.85, der=.12*Math.sin(T*.7);      // chute : tout le devant dégringole vers nous
      for(let y=Math.max(0,(YF-plein*(haut+fr))|0);y<bs&&y<H;y++){ const q=(YF-y)/plein, i=y*W+x; if(q<pied) break; const vm=(YF-y)/SC, pr=(haut-q)*plein, by=BAYER[(y&3)*4+(x&3)];                                   // pr : l'épaisseur d'écume au-dessus de ce pixel
        if(pr>=0){ if(choc>.05&&pr<9*choc&&fi(d*17+q*4,vm*26+T*16)*.7+by*.3>.28+pr/(12*choc)) continue;
          const tw=.30*(br(d*2.2+9,vm*2.4+T*1.3)-.5), u1=d+der*vm+tw, i1=(((-vm-chute)*tm&mq)<<dq)+(u1*tm&mq), i2=(((-vm*1.25-chute2)*tm&mq)<<dq)+((u1*.8+T*.12+5.3)*tm&mq), h1=bh[i1], h2=bh[i2]*.96, h=h1>h2?h1:h2, sol=(y-YB+lang*.5)/(lang*(.5+pos)+.01);
          if(C.use>0&&1-h+.3*by<C.use*(.75+.55*clamp(q/haut,0,1))) continue;                                                                       // elle s'éclaircit : les creux s'ouvrent les premiers
          if(sol>0&&h<sol*sol*.95+.12*by) continue;                                                                                              // le bas : des paquets qui roulent en avant, pas une ligne
          let l=.08+1.02*(h1>h2?bl[i1]:bl[i2])+.34*(br(d*1.3+T*.3,vm*1.9+T*.9)-.42)+.26*choc; l+=(pr<2.2*ks+1?.30:pr<6*ks?.12:0)-.16*(1-choc)*ease((.55-q/haut)/.5)+(sol>.25?.16:0)-.20*C.use;
          if(vieux>.3&&h<.17*vieux&&q<haut*.7&&pr>4*ks){ put(i,.50+.5*h,NAPPE); continue; }                                                       // au fond des creux on voit l'eau brassée
          put(i,clamp(l,.06,1),ECUME); }
        else if(pr>-(5+26*(1-vieux))*ks&&.6*br(d*8,vm*17+T*9)+.4*fi(d*11,vm*12+T*8)>.47+(q-haut)*(2.0-1.0*choc)+.3*ease(b-.6)+.10*ease((b-1)/1.5)) put(i,.9,ECUME); }
      /* devant : seulement une ombre au ras de l'eau */
      if(b>.12){ const n0=3.2*ks; for(let y=Math.max(0,Math.ceil(bs)),n=0;n<n0&&y<H;y++,n++){ const i=y*W+x; if(M[i]===BRUT) break; if(M[i]===ECUME) continue; if(M[i]===SOLEIL){ M[i]=MER; L[i]=.40; } L[i]=Math.max(.10,L[i]-.20*(1-n/n0)); } } } }
  /* reflet au pied */
  for(let x=0;x<W;x++){ const C=COL[x], n=C.plein*.30, m=ease((C.a-C.tf)/.35), y0=Math.ceil(YB+1.5*m+1.8*(C.nu+.5)*m);
    for(let y=Math.max(0,y0);y<y0+n&&y<H;y++){ const i=y*W+x; if(M[i]===BRUT) break; if(M[i]===ECUME) continue; const f=(1-(y-y0)/n)*.6*lerp(ease((y-y0+1)/(13*H/195)),1,m); if(M[i]===SOLEIL&&m<.5&&f>.25){ M[i]=MER; L[i]=.34; } L[i]=lerp(L[i],lerp(.20,.62,m)+(fi(C.d*9,y*2+T*1.5)-.5)*.2,f*(1-C.use)); } }
}

/* ---------- le pinceau des personnages : des polygones, un contour à l'encre ---------- */
const GW=260,GH=230, gl=new Float32Array(GW*GH).fill(-1), gm=new Uint8Array(GW*GH); let gx0=0,gy0=0,gx1=GW-1,gy1=GH-1;
function vider(){ for(let y=gy0;y<=gy1;y++) gl.fill(-1,y*GW+gx0,y*GW+gx1+1); gx0=GW; gy0=GH; gx1=gy1=0; }
function poly(p,l,m,l2){ let a=1e9,b=-1e9,x0=1e9,x1=-1e9; for(const q of p){a=Math.min(a,q[1]);b=Math.max(b,q[1]);x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);} gx0=Math.max(0,Math.min(gx0,(x0|0)-5)); gx1=Math.min(GW-1,Math.max(gx1,(x1|0)+5)); gy0=Math.max(0,Math.min(gy0,(a|0)-5)); gy1=Math.min(GH-1,Math.max(gy1,(b|0)+5));
  for(let y=Math.max(0,Math.floor(a));y<=Math.min(GH-1,Math.ceil(b));y++){ const xs=[],c=y+.5; for(let i=0;i<p.length;i++){ const [x1,y1]=p[i],[x2,y2]=p[(i+1)%p.length]; if((y1<=c&&y2>c)||(y2<=c&&y1>c)) xs.push(x1+(c-y1)/(y2-y1)*(x2-x1)); }
    xs.sort((m,n)=>m-n); const z=l2===undefined?l:lerp(l,l2,(y-a)/Math.max(1,b-a)); for(let i=0;i+1<xs.length;i+=2)for(let x=Math.max(0,Math.round(xs[i]));x<Math.min(GW,Math.round(xs[i+1]));x++){ gl[y*GW+x]=z; gm[y*GW+x]=m; } } }
function coller(X,Y,o){
  const x0=Math.round(X)-GW/2,y0=Math.round(Y)-GH/2;
  for(let y=Math.max(1,gy0);y<Math.min(GH-1,gy1+1);y++)for(let x=Math.max(1,gx0);x<Math.min(GW-1,gx1+1);x++){ const sx=x+x0,sy=y+y0; if(sx<0||sy<0||sx>=W||sy>=H||(o.coupe&&sy>o.coupe)) continue; const i=y*GW+x,j=sy*W+sx,bord=gl[i]<0&&(gl[i-1]>=0||gl[i+1]>=0||gl[i-GW]>=0||gl[i+GW]>=0); if(gl[i]<0&&!bord) continue;
    if(o.voile&&(BAYER[(sy&3)*4+(sx&3)]>o.voile||M[j]===ECUME&&COL[sx].b>0)) continue; if(bord) put(j,0,ENCRE); else put(j,gl[i],gm[i]); }
}

/* ---------- le petit crabe de La Moule Volante, redessiné, sur une planche en volume ----------
   La planche est un vrai objet : phi est son inclinaison vers nous. À mi-hauteur elle épouse la face, on voit le dessus (phi > 0) ;
   en bas, quand il appuie sur le rail, on voit le dessous et les ailerons (phi < 0). rot : le nez qui monte ou qui descend.
   acc : accroupi ; lean : le corps qui penche ; av, ar : où sont les pinces ; peur : 0 à 1. */
const POSES={
  glisse:{phi:.98,acc:.25,lean:-.04,av:[.47,-.22],ar:[-.50,-.26],ang:.75,ouv:.35},
  tube:  {phi:.88,acc:1.0,lean:.16,av:[.52,-.12],ar:[-.56,.02],ang:.15,ouv:.20},
  bas:   {phi:-.92,acc:.85,lean:.34,av:[.50,.02],ar:[-.42,-.42],ang:.55,ouv:.30},
  plat:  {phi:.10,acc:.45,lean:.06,av:[.50,-.16],ar:[-.50,-.20],ang:.60,ouv:.30},
  monte: {phi:.62,acc:.55,lean:-.20,av:[.46,-.34],ar:[-.50,-.06],ang:.85,ouv:.35},
  haut:  {phi:1.22,acc:.70,lean:.26,av:[.52,-.10],ar:[-.36,-.48],ang:.95,ouv:.45},
  air:   {phi:.50,acc:0,lean:0,av:[.40,-.50],ar:[-.40,-.50],ang:1.35,ouv:1.0},
  rame:  {phi:.80,acc:1.15,lean:.10,av:[.50,.06],ar:[-.46,.06],ang:-.5,ouv:.10},                      // au pic, à plat ventre
  saut:  {phi:.86,acc:.90,lean:-.10,av:[.46,-.44],ar:[-.50,-.36],ang:1.10,ouv:.80},                   // il se lève, la planche bascule dans la pente
  frein: {phi:.84,acc:.55,lean:-.42,av:[.42,-.46],ar:[-.62,.17],ang:1.00,ouv:.55},                    // le stall : tout le poids sur l'arrière, une pince qui traîne dans la face
  file:  {phi:.94,acc:.90,lean:.32,av:[.60,-.14],ar:[-.40,-.40],ang:.35,ouv:.15},                     // penché vers l'avant, il cherche la vitesse
  flot:  {phi:.40,acc:.62,lean:-.06,av:[.54,-.36],ar:[-.56,-.38],ang:1.00,ouv:.60},                   // le flotteur : à plat sur la crête, les pinces écartées
  assis: {phi:.34,acc:1.05,lean:0,av:[.42,-.42],ar:[-.42,-.42],ang:1.25,ouv:.70}};
const PL={L:.98,W:.265,e:.055};
function planche(P,t,phi,o){
  const sf=Math.sin(phi),cf=Math.cos(phi),N=18, lar=u=>u>0?PL.W*Math.pow(Math.max(0,1-Math.pow(u,2.3)),.78):PL.W*(1-.42*Math.pow(-u,2.6)), roc=u=>.15*Math.pow(Math.max(0,(u-.30)/.70),2)+.05*Math.pow(Math.max(0,(-u-.55)/.45),2);
  const ct=Math.cos(o.tour||0), st=Math.sin(o.tour||0);                                          // tour : le 360, à plat comme une toupie
  const q=(u,k,ep)=>[u*PL.L*ct-k*lar(u)*st,-roc(u)*Math.max(.35,cf)+(u*PL.L*st+k*lar(u)*ct)*sf+(ep||0)*(cf<0?-Math.max(.30,-cf):Math.max(.30,cf))], bande=(u0,u1,k0,k1,ep)=>{ const a=[],b=[]; for(let i=0;i<=N;i++){ const u=u0+(u1-u0)*i/N; a.push(q(u,k0,ep)); b.push(q(u,k1,ep)); } return P(a.concat(b.reverse())); };
  const aileron=(u,k,h)=>{ const a=q(u+.11,k,PL.e),b=q(u-.05,k,PL.e),c=[b[0]-.05,b[1]+h*Math.max(.45,cf)]; poly(P([a,b,c]),.6,NOIR); };
  if(phi>=0){                                                                                        // le dessus : crème, un nez rose, la latte au milieu, le grip sous la patte arrière
    if(phi<.5&&!o.eau) aileron(-.80,0,.17);
    if(phi>1.6) for(const [u,k] of [[-.64,-.75],[-.86,-.30],[-.70,-.95]]){ const a=q(u+.12,k),b=q(u-.05,k); poly(P([a,b,[b[0]-.06,b[1]-.24*Math.min(1,(phi-1.4)*2)]]),.6,NOIR); }      // les ailerons sortis de l'eau
    poly(bande(-1,1,-1,1,PL.e),.30,DECK); poly(bande(-1,1,1,1.0,PL.e*.6),.3,DECK); poly(bande(-1,1,-1,1),1,DECK,phi>.4?.72:1);
    if(phi>.30){ poly(bande(.52,1,-1,1),.62,CHAUD,.45); poly(bande(.44,.48,-1,1),.62,CHAUD); poly(bande(-.94,-.66,-.62,.62),.9,NOIR); const a=P([q(-.62,0)])[0],b=P([q(.42,0)])[0],n=Math.max(1,Math.abs(b[0]-a[0])|0); for(let i=0;i<=n;i++){ const x=Math.round(lerp(a[0],b[0],i/n)),y=Math.round(lerp(a[1],b[1],i/n)),e=y*GW+x; if(gl[e]>=0){ gl[e]=.40; gm[e]=DECK; } } }
  } else {                                                                                          // le dessous : doré, trois ailerons
    poly(bande(-1,1,-1,1),1,DECK); poly(bande(-1,1,-1,1,PL.e),.80,BEC,.35); poly(bande(-.30,.10,-.9,.9,PL.e),.62,CHAUD,.45); poly(bande(.18,.24,-.9,.9,PL.e),.62,CHAUD);
    aileron(-.66,-.62,.15); aileron(-.66,.62,.15); aileron(-.84,0,.19); }
}
function crabe(X,Y,t,o){
  vider(); const rot=o.rot||0, c=Math.cos(rot),n=Math.sin(rot), P=a=>a.map(([x,y])=>{ x*=t;y*=t; return [GW/2+x*c-y*n,GH/2+x*n+y*c]; }), phi=o.phi||0, acc=o.acc||0, peur=o.peur||0, sf=Math.sin(phi), up=phi<0?.95:phi<1.35?Math.max(.74,Math.cos(phi)):lerp(.74,-.72,ease((phi-1.35)/.75));
  const rouge=i=>i/6, trait=(a,b,e,i)=>{ const dx=b[0]-a[0],dy=b[1]-a[1],m=Math.hypot(dx,dy)||1,nx=-dy/m*e,ny=dx/m*e; poly(P([[a[0]+nx,a[1]+ny],[b[0]+nx,b[1]+ny],[b[0]-nx,b[1]-ny],[a[0]-nx,a[1]-ny]]),rouge(i),CRABE); };
  if(o.seul==='planche'){ planche(P,t,phi,o); coller(X,Y,o); return; }
  const xb=-.07, h=(.37-.125*acc)*up, la=(o.lean||0)-rot*(o.droit===undefined?.45:o.droit), cl=Math.cos(la),sl=Math.sin(la), ct=Math.cos(o.tour||0),st=Math.sin(o.tour||0),dos=ct<-.25, fl=lerp(1,.80,Math.abs(st)), C=[xb*ct+Math.sin(la)*h*.9,-h+(phi<0?-.05:.015)+xb*st*sf], K=([x,y])=>[C[0]+x*fl*cl-y*sl,C[1]+x*fl*sl+y*cl], KP=a=>P(a.map(K));
  if(o.seul!=='crabe'&&phi>=0) planche(P,t,phi,o);
  /* les pattes : trois de chaque côté, le genou en l'air, posées sur toute la largeur de la planche */
  const j=Math.sin(T*18)*peur*.02, patte=(k,q)=>{ const pu=xb+k*[.27,.41,.36][q]+(q===1?j*k:0), pv=[.60,.05,-.55][q]*PL.W, pied=[pu*ct-pv*st,(pu*st+pv*ct)*sf-(q===2?.01:0)]; k=ct<0?-k:k; const g=K([k*[.17,.23,.20][q],[.13,.08,.01][q]]), gen=[lerp(g[0],pied[0],.55)+k*[.07,.12,.09][q],lerp(g[1],pied[1],.40)-[.05,.10,.13][q]*(1-.3*acc)]; trait(g,gen,.040,q===2?0:1); trait(gen,pied,.034,q===2?0:q===1?1:2); };
  for(const k of [-1,1]){ patte(k,2); patte(k,1); }
  /* une pince : un bras plié, une grosse boule claire, deux doigts qui claquent */
  const clac=(o.ouv||0)*.35+peur*(.35+.35*Math.sin(T*(8+30*peur))), bras=(k,m)=>{ if(o.tour){ m=[m[0]*ct,m[1]+m[0]*st*.30]; if(ct<0) k=-k; } const H=K(m), ep=K([k*.24,-.06]), co=[lerp(ep[0],H[0],.55)+k*.03,lerp(ep[1],H[1],.45)+.07], a0=o.ang===undefined?.8:o.ang, ang=la+(k>0?-a0:a0-Math.PI);
    trait(ep,co,.042,1); trait(co,H,.040,2); const u=[Math.cos(ang),Math.sin(ang)], v=[-u[1]*k,u[0]*k], pt=(x,y)=>[H[0]+u[0]*x+v[0]*y,H[1]+u[1]*x+v[1]*y], w=.05+.11*clac;
    poly(P([pt(-.07,.05),pt(-.02,.115),pt(.08,.12),pt(.20,.05+w*.6),pt(.215,.015+w*.7),pt(.07,.02)]),rouge(2),CRABE);                                   // le petit doigt
    poly(P([pt(-.09,.03),pt(-.10,-.07),pt(-.02,-.145),pt(.11,-.14),pt(.25,-.05-w),pt(.255,-.015-w),pt(.09,-.015),pt(.02,.05)]),rouge(4),CRABE);
    poly(P([pt(-.05,-.06),pt(.00,-.115),pt(.09,-.11),pt(.05,-.07)]),rouge(5),CRABE); };
  const bal=Math.sin(T*2.7)*.025*(1-acc*.6), av=o.av||[.47,-.22], ar=o.ar||[-.5,-.26]; bras(-1,[ar[0],ar[1]+bal]);
  /* la carapace : la même silhouette, en trois ombres et un reflet */
  poly(KP([[-.315,.00],[-.27,-.12],[-.17,-.195],[.17,-.195],[.27,-.12],[.315,.00],[.25,.13],[.12,.185],[-.12,.185],[-.25,.13]]),rouge(3),CRABE);
  poly(KP([[-.305,.03],[.305,.03],[.25,.13],[.12,.185],[-.12,.185],[-.25,.13]]),rouge(2),CRABE); poly(KP([[-.22,.115],[.22,.115],[.12,.185],[-.12,.185]]),rouge(1),CRABE);
  poly(KP([[-.23,-.125],[-.16,-.195],[.17,-.195],[.23,-.125]]),rouge(4),CRABE); poly(KP([[-.12,-.19],[.10,-.19],[.07,-.145],[-.14,-.145]]),rouge(5),CRABE);
  const pix=([x,y],l,m)=>{ const e=P([[x,y]])[0],i=(e[1]|0)*GW+(e[0]|0); gl[i]=l; gm[i]=m; }; pix(K([-.19,-.03]),rouge(5),CRABE); pix(K([.20,-.02]),rouge(2),CRABE); pix(K([.13,-.06]),rouge(5),CRABE);
  patte(-1,0); patte(1,0); bras(1,[av[0],av[1]-bal]);
  /* les yeux, noirs et ronds sur leurs tiges, avec leur éclat : ils regardent devant, ils grossissent avec la peur */
  const dx=o.regard===undefined?1:o.regard, ferme=peur>.4&&(T*(3+peur*6))%1<.14, haut=.30+.05*peur-.03*acc;
  for(const k of [-1,1]){ const b=K([k*.105+.02,-.17]), e=K([k*.115+.035,-haut]); trait(b,e,.030,1); const z=P([e])[0], ex=Math.round(z[0]),ey=Math.round(z[1]), g=t>22?1:0, R=1+g; const px=(x,y,l,m)=>{ const i=(ey+y)*GW+ex+x; gl[i]=l; gm[i]=m; };
    for(let y=-R;y<R+(g?0:1);y++)for(let x=-R;x<R+(g?0:1);x++){ const coin=g&&(x===-R||x===R-1)&&(y===-R||y===R-1); if(coin) continue; if(ferme) px(x,y,y===0?0:rouge(3),y===0?NOIR:CRABE); else px(x,y,0,NOIR); }
    if(!ferme&&!dos){ const gx=g?(dx>0?0:-1):0; px(gx,-1,1,PLUME); if(g){ px(gx,0,1,PLUME); if(peur>.5) px(dx>0?-1:0,-1,1,PLUME); } } }
  if(o.seul!=='crabe'&&phi<0) planche(P,t,phi,o);
  coller(X,Y,o);
}
/* le snap, en sept images clés (en secondes) : frappe corps tendu, l'arrière décroche et passe au-dessus de lui, il se regroupe et repart.
   temps, rot, phi, acc, lean, droit, pivot, pince avant, pince arrière, angle, ouverture */
const SNAP=[[0,-.95,.90,.50,-.10,.45,0,.40,-.42,-.45,-.20,.9,.3],[.13,-1.22,1.00,.05,.12,.50,.30,.34,-.55,-.44,-.30,1.1,.6],[.25,-.45,1.72,.35,.42,.80,1,.50,-.22,-.36,-.46,.8,.8],[.39,.72,2.20,.60,.34,.95,1,.52,.02,-.30,-.54,.7,1],[.52,1.04,2.05,.80,.18,.90,.85,.50,.02,-.36,-.50,.6,.7],[.70,.62,1.20,1.0,.04,.55,.25,.50,-.10,-.50,-.20,.5,.3],[.90,.20,.95,.55,0,.45,0,.47,-.22,-.50,-.26,.75,.35]];
/* l'air 360 : phase 0 à 1 il tape la lèvre, 1 à 2 il vole (la dernière colonne est le tour), 2 à 3 il se reçoit */
const AIR=[[0,-1.18,.98,.25,.02,.5,.2,.36,-.50,-.45,-.34,1.1,.5,0],[1,-.92,.92,.05,.12,.75,.3,.42,-.52,-.36,-.46,1.0,.8,.35],[1.28,-.45,.90,.75,.12,1,.1,.34,-.10,-.42,-.52,.5,.9,1.9],[1.55,-.10,.86,1.0,.08,1,0,.32,.02,-.46,-.54,.4,1,3.7],[1.80,.20,.88,.80,.04,1,0,.38,-.12,-.48,-.50,.6,.9,5.4],[2,.40,.94,.35,0,.7,0,.44,-.34,-.50,-.38,.9,.9,6.18],[2.35,.24,1.0,1.0,-.04,.5,0,.50,-.08,-.54,-.12,.4,.3,6.2832],[3,.02,.96,.35,0,.45,0,.47,-.22,-.50,-.26,.75,.35,6.2832]];
/* l'alley-oop : même départ, mais le nez part vers l'arrière et il tourne à l'envers, la planche presque debout, avant de se remettre à plat */
const OOP=[[0,-1.25,1.0,.20,.02,.5,.2,.36,-.50,-.45,-.34,1.1,.5,0],[1,-1.12,1.02,.15,-.08,.8,.25,.34,-.54,-.40,-.42,1.1,.9,-.25],[1.28,-.82,1.15,.80,-.14,1,.1,.24,-.42,-.50,-.30,.9,1,-1.7],[1.55,-.45,1.22,1.0,-.06,1,0,.30,-.02,-.50,-.46,.5,1,-3.5],[1.80,.04,1.05,.85,0,1,0,.36,-.16,-.50,-.46,.6,.9,-5.2],[2,.38,.96,.40,0,.7,0,.44,-.34,-.50,-.38,.9,.9,-6.10],[2.35,.24,1.0,1.0,-.04,.5,0,.50,-.08,-.54,-.12,.4,.3,-6.2832],[3,.02,.96,.35,0,.45,0,.47,-.22,-.50,-.26,.75,.35,-6.2832]];
/* le roundhouse, en secondes, le long de son huit : il appuie en bas, monte, se couche dans la boucle, revient par le bas, grimpe vers la mousse et tape la lèvre ; là les dérives lâchent, l'arrière passe par-dessus, et il redescend.
   La dernière colonne est le cap de la planche (0 : vers l'épaule, 1,57 : vers le bas, 3,14 : vers la mousse) */
const CUT=[[0,.05,.85,.45,.05,.5,0,.46,-.20,-.48,-.24,.7,.3,0],[.20,.30,.10,.75,.22,.6,0,.50,-.04,-.44,-.36,.6,.3,0],[.36,-.22,-.92,.92,.34,.45,0,.50,.02,-.42,-.42,.55,.3,0],[.60,-1.02,.55,.50,-.12,.5,0,.44,-.38,-.50,-.10,.9,.4,0],[.86,-1.08,.92,.25,-.10,.6,0,.38,-.50,-.46,-.30,1.1,.6,.05],[1.04,-.62,1.12,.55,-.26,.9,0,.44,-.40,-.46,-.30,1.0,.6,.42],[1.22,-.18,1.28,.90,-.46,1,0,.50,-.16,-.56,.02,.7,.5,1.05],[1.42,.08,1.30,1.0,-.56,1,0,.50,-.10,-.60,.10,.6,.4,1.72],[1.64,.10,1.18,.95,-.42,1,0,.48,-.16,-.58,.02,.6,.4,2.35],[1.90,.12,1.0,.90,-.08,1,0,.46,-.22,-.50,-.18,.7,.35,2.95],[2.14,.55,.90,.70,.10,.8,0,.44,-.34,-.46,-.34,.9,.4,3.14],[2.40,1.02,.88,.35,.16,.7,0,.40,-.48,-.42,-.44,1.1,.6,3.20],[2.60,1.16,1.0,.10,.10,.7,.2,.38,-.54,-.40,-.50,1.2,.8,3.16],[2.70,.98,1.45,.25,.22,.85,.8,.44,-.40,-.40,-.52,1.0,.9,2.80],[2.80,.50,1.95,.55,.38,1,1,.50,-.12,-.38,-.54,.8,1,2.12],[2.93,.20,2.10,.80,.30,1,1,.52,.02,-.38,-.52,.6,.9,1.35],[3.08,.42,1.75,.92,.12,.9,.6,.52,.00,-.44,-.46,.6,.6,.62],[3.24,.52,1.20,.95,.02,.6,.2,.50,-.10,-.50,-.24,.5,.35,.16],[3.46,.14,.95,.50,0,.45,0,.47,-.22,-.50,-.26,.75,.35,0]];
/* la toupie, en secondes : il se ramasse, s'ouvre, les dérives lâchent et la planche fait un tour à plat, dans le même sens que l'alley-oop, sans quitter la face */
const SPIN=[[0,-.04,.98,.50,.00,.5,0,.47,-.22,-.50,-.24,.75,.35,0],[.16,-.30,1.02,.95,-.22,.8,0,.34,-.08,-.58,-.38,.6,.4,.32],[.30,-.20,1.14,.75,-.12,1,.35,.28,-.48,-.50,-.28,1.1,.9,-.55],[.45,-.06,1.22,.50,.10,1,.7,.38,-.56,-.42,-.52,1.35,1,-2.05],[.60,.06,1.24,.45,.12,1,.75,.42,-.54,-.40,-.56,1.35,1,-3.65],[.75,.14,1.16,.60,.05,1,.5,.44,-.44,-.46,-.48,1.1,.9,-5.15],[.90,.18,1.02,.95,.00,.9,.2,.50,-.14,-.54,-.20,.7,.5,-6.08],[1.12,.04,.96,.45,0,.45,0,.47,-.22,-.50,-.26,.75,.35,-6.2832]];
/* le reverse : la même toupie, dans l'autre sens. Le nez plonge d'abord vers le bas de la vague */
const SPINR=SPIN.map((k,i)=>{ const q=[...k]; q[13]=-k[13]; if(i&&i<SPIN.length-1){ q[1]=-k[1]*.75; q[4]=-k[4]; q[7]=-k[9]; q[8]=k[10]; q[9]=-k[7]; q[10]=k[8]; } return q; });
/* en sortie de roundhouse : il arrive sur la lèvre le nez vers la mousse, et il s'envole en faisant un tour et demi, dans un sens ou dans l'autre */
const demi=(sens)=>[[0,1.12,1.0,.15,.10,.7,.2,.38,-.54,-.40,-.50,1.2,.8,3.14],[1,1.05,.98,.10,.08,.7,.2,.38,-.54,-.40,-.50,1.2,.8,3.14],[1.26,.55,1.05,.80,.06,1,.1,.30,-.18,-.46,-.40,.7,1,Math.PI+sens*1.9],[1.52,.10,1.10,1.0,0,1,0,.30,.00,-.48,-.50,.4,1,Math.PI+sens*4.6],[1.78,.12,1.02,.85,0,1,0,.36,-.14,-.50,-.48,.6,.9,Math.PI+sens*7.5],[2,.38,.95,.38,0,.7,0,.44,-.34,-.50,-.38,.9,.9,Math.PI+sens*9.2],[2.35,.24,1.0,1.0,-.04,.5,0,.50,-.08,-.54,-.12,.4,.3,Math.PI+sens*9.4248],[3,.02,.96,.35,0,.45,0,.47,-.22,-.50,-.26,.75,.35,Math.PI+sens*9.4248]];
const OOP5=demi(-1), AIR5=demi(1), rond360=F=>F.n==='spin'||F.n==='spinr';
const phaseAir=(F,tl)=>F.t<.12?F.t/.12:F.t<tl?1+(F.t-.12)/(tl-.12):2+Math.min(1,(F.t-tl)/.34);
function volte(F){                                                            // si la deuxième tape arrive en plein vol, le début du 360 devient l'élan de l'alley-oop
  if(F.demi) return cle(F.n==='oop'?OOP5:AIR5,phaseAir(F,F.tl)); if(F.n==='air') return cle(AIR,phaseAir(F,F.tl)); if(!F.tc) return cle(OOP,phaseAir(F,F.tl));
  const b=cle(OOP,F.t<F.tl?1+(F.t-F.tc)/(F.tl-F.tc):2+Math.min(1,(F.t-F.tl)/.34)), z=ease((F.t-F.tc)/.24); if(z>=1) return b; const a=cle(AIR,phaseAir(F,F.tl0)); return b.map((v,i)=>lerp(a[i],v,z));
}
function cle(K,t){ let i=0; while(i<K.length-2&&t>K[i+1][0]) i++; const a=K[Math.max(0,i-1)],b=K[i],c=K[i+1],d=K[Math.min(K.length-1,i+2)],x=clamp((t-b[0])/(c[0]-b[0]),0,1); return b.map((v,j)=>.5*(2*v+(c[j]-a[j])*x+(2*a[j]-5*v+4*c[j]-d[j])*x*x+(3*v-a[j]-3*c[j]+d[j])*x*x*x)); }
/* la posture suit la vague : où il est dans la face, s'il monte, s'il appuie, s'il est dans le tube */
let gerbes=[], secousse=0, garde=0;
/* le paquet d'eau : pendant le pivot, l'arrière de la planche lance des jets par-dessus la lèvre ; chacun est une langue d'eau qui s'étire, retombe et se déchire */
let arcs=[];
function arc(dt,R,X,Y,t,nez){ const F=R.fig, k=H/195, V=1.9;                 // la planche creuse son huit dans la face ; la vague l'emporte doucement vers la mousse
  if(F&&(F.n==='cut'&&(F.t<2.62||F.t>2.96)||rond360(F)&&F.t>.10&&F.t<1.0)) arcs.push({x:X-t*.80*nez[0],y:Math.min(YB-2,Y+t*.10-t*.80*nez[1]),t:0,c:rond360(F)?1:0,e:rond360(F)?.9:F.t>.95&&F.t<1.95?1.15:F.t<.5?1:.75}); for(const a of arcs){ a.t+=dt*(a.c?3:1); a.x-=(a.c?44:24)*k*dt; } arcs=arcs.filter(a=>a.t<V);
  for(let i=1;i<arcs.length;i++){ const A=arcs[i-1],B=arcs[i]; if(B.t>A.t||A.t-B.t>(A.c?.3:.12)||Math.abs(A.x-B.x)>30) continue; const f=1-A.t/V, n=Math.max(1,Math.ceil(Math.max(Math.abs(B.x-A.x),Math.abs(B.y-A.y)))), ep=Math.max(1,Math.round((1.2+3.2*f*f)*k*A.e)); for(let q=0;q<n;q++){ const x=Math.round(lerp(A.x,B.x,q/n)),y=Math.round(lerp(A.y,B.y,q/n)); for(let z=0;z<ep;z++) for(let u=0;u<(ep>2?2:1);u++){ const X2=x+u,Y2=y+z-(ep>>1),e=Y2*W+X2; if(X2>=0&&X2<W&&Y2>=0&&Y2<YB&&M[e]===MER&&BAYER[(Y2&3)*4+(X2&3)]<f*1.55-z*.08) put(e,.70+.30*f,ECUME); } } }
}
function eventail(dt,R,X,Y,t,rot,nez){
  const F=R&&R.fig, k=H/195, jet=(x,y,an,v,l)=>{ if(gerbes.length<300) gerbes.push({w:(x-W/2)/SC+Cx,y,vx:Math.cos(an)*v+(l||0)*k,vy:-Math.sin(an)*v,t:0,v:.50+Math.random()*.45,e:Math.random()<.65?2:1,l:.045+Math.random()*.10}); }, alea=()=>(Math.random()+Math.random()-1);
  if(R&&!F&&R.frein>.25&&R.stall>0&&R.stall<.55){ const n=dt*430*R.frein*(R.stall<.4?1:.4); for(let i=0;i<n||Math.random()<n-i;i++){ jet(X-t*(.55+.45*Math.random())*nez[0],Y+t*.10-t*.8*nez[1],.55+Math.random()*.85,(70+Math.random()*190)*R.frein*k,60); if(i>30) break; } }      // le frein à main : l'arrière planté dans la face, tout part vers l'avant
  if(F&&rond360(F)&&F.t>.20&&F.t<.92){ const qx=X-t*.9*nez[0], qy=Y-t*.9*nez[1], n=dt*(170+330*F.f)*Math.sin(Math.PI*(F.t-.20)/.72), an=Math.atan2(nez[1],-nez[0]); for(let i=0;i<n||Math.random()<n-i;i++){ const u=.5+.5*Math.random(), h=an+alea()*.6-.5; jet(lerp(X,qx,u),lerp(Y,qy,u)+t*.08,Math.sin(h)<.1?(Math.cos(h)>0?.47:2.67):h,(60+Math.pow(Math.random(),.7)*140)*(.55+.5*F.f)*k,40); if(i>30) break; } }      // la toupie : l'arrière balaie un cercle d'eau
  if(F&&F.n==='cut'){ const qx=X-t*.9*nez[0], qy=Y-t*.9*nez[1];
    if(F.t>.98&&F.t<1.80){ const z=(F.t-.98)/.82, n=dt*(330+470*F.f)*Math.sin(Math.PI*Math.pow(z,.75)), dehors=Math.atan2(nez[0],nez[1]); for(let i=0;i<n||Math.random()<n-i;i++){ const u=Math.random(); jet(lerp(X,qx,.35+.65*u),lerp(Y,qy,.35+.65*u)+t*.08,Math.max(.12,dehors)+alea()*.55+.12,(80+Math.pow(Math.random(),.7)*200)*(.55+.55*F.f)*k,45); if(i>40) break; } }      // la boucle : tout le rail dans l'eau, la gerbe part vers l'extérieur du virage
    if(F.t>2.62&&F.t<2.92){ const z=(F.t-2.62)/.30, n=dt*(420+520*F.f)*(1.1-.6*z); for(let i=0;i<n||Math.random()<n-i;i++){ const u=.4+.6*Math.random(); jet(lerp(X,qx,u),lerp(Y,qy,u),lerp(1.30,2.55,z)+alea()*.60,(95+Math.pow(Math.random(),.7)*210)*(.62+.46*F.f)*k,10); if(i>44) break; } } }                                     // la lèvre : l'arrière balaie et l'envoie par-dessus
  if(F&&F.n!=='cut'&&!rond360(F)&&F.t>.13&&F.t<(F.tl?.30:.44)+.07*(F.bt||0)){ const G0=.42+.80*(F.bt||0)+1.05*(F.cr||0), z=(F.t-.13)/.31, n=dt*(230+330*F.f)*(1.15-.6*z)*(F.final?1.5:1)*G0; for(let i=0;i<n||Math.random()<n-i;i++){ const u=.45+.55*Math.random(), an=lerp(2.45,1.30,z)+(Math.random()+Math.random()-1)*.62, v=(95+Math.pow(Math.random(),.7)*205)*(.62+.46*F.f)*(.80+.20*(F.bt||0)+.28*(F.cr||0))*k; if(gerbes.length<400) gerbes.push({w:(X-t*.95*u*Math.cos(rot)-W/2)/SC+Cx,y:Y-t*.95*u*Math.sin(rot),vx:Math.cos(an)*v+55*k,vy:-Math.sin(an)*v,t:0,v:.50+Math.random()*.42,e:Math.random()<.65?2:1,l:.045+Math.random()*.10}); if(i>60) break; } }
  gerbes=gerbes.filter(g=>(g.t+=dt)<g.v); const G=390*k;
  for(const g of gerbes){ const x0=xDe(g.w), fin=g.t/g.v, a=Math.max(0,g.t-g.l*(1.15-1.02*fin)), n=Math.max(2,Math.ceil((g.t-a)*Math.hypot(g.vx,g.vy+G*g.t)*1.1)); for(let i=0;i<=n;i++){ const q=lerp(a,g.t,i/n), x=Math.round(x0+g.vx*q), y=Math.round(g.y+g.vy*q+G*q*q/2), ep=fin<.35&&i>n*.75?1:g.e;
      for(let u=0;u<ep;u++)for(let w=0;w<ep;w++){ const sx=x+u,sy=y+w; if(sx<0||sy<0||sx>=W||sy>=YB) continue; if(fin>.45&&BAYER[(sy&3)*4+(sx&3)]<(fin-.45)*1.7) continue; put(sy*W+sx,w&&u?.62:.80+.2*(i/n),ECUME); } } }
}
const bord=R=>S.dansTube&&!R.fig?Math.max(clamp(1-(R.yh-R.y)/.10,0,1),clamp(1-(R.y-R.yb)/.08,0,1)):0;      // à quel point il frôle le plafond ou le bas du tube
function posture(R,hp,dt){
  const o=R.po||(R.po={...POSES.air,av:[...POSES.air.av],ar:[...POSES.air.ar],rot:0,peur:.8,ay:0,yv:R.yv}), k=Math.min(1,dt*9);
  o.ay=lerp(o.ay,(R.yv-o.yv)/Math.max(dt,.004),Math.min(1,dt*7)); o.yv=R.yv; const y=R.y, w={};
  if(!R.entre) w[R.te<.36?'rame':'saut']=1; else if(R.flot){ w.flot=1; w.glisse=.05; } else { w.frein=2.4*R.frein; w.file=1.3*R.plus; w.bas=ease((.34-y)/.16)*clamp(Math.max(o.ay*.16,R.yv*.55),0,1); w.plat=1.6*ease((.40-y)/.26)*(1-w.bas); w.haut=ease((y-.60)/.16)*clamp(.45-R.yv*.6,0,1); w.monte=clamp((R.yv-.25)*1.1,0,1)*(1-w.bas); w.tube=S.dansTube?1.3*ease((y-.08)/.22):0; w.glisse=.5*ease((y-.10)/.24)+.02; }
  let som=0; const v={phi:0,acc:0,lean:0,ang:0,ouv:0,ax:0,ay2:0,bx:0,by:0}; for(const n in w){ const p=POSES[n],g=w[n]; if(!g) continue; som+=g; v.phi+=g*p.phi; v.acc+=g*p.acc; v.lean+=g*p.lean; v.ang+=g*p.ang; v.ouv+=g*p.ouv; v.ax+=g*p.av[0]; v.ay2+=g*p.av[1]; v.bx+=g*p.ar[0]; v.by+=g*p.ar[1]; }
  if(w.bas>.3) v.phi=lerp(v.phi,POSES.bas.phi*som,ease((w.bas-.3)/.4));                              // quand il appuie vraiment, la planche bascule franchement
  for(const n of ['phi','acc','lean','ang','ouv']) o[n]=lerp(o[n],v[n]/som,k); o.av[0]=lerp(o.av[0],v.ax/som,k); o.av[1]=lerp(o.av[1],v.ay2/som,k); o.ar[0]=lerp(o.ar[0],v.bx/som,k); o.ar[1]=lerp(o.ar[1],v.by/som,k);
  if(R.roule&&!R.fig){ o.phi=lerp(o.phi,.62+.10*Math.sin(T*6),.3); o.rot+=(.10*Math.sin(T*7.3)-o.rot)*.25; }
  if(w.rame){ const q=T*17; o.av=[.48+.12*Math.sin(q),.05+.13*Math.cos(q)]; o.ar=[-.44+.12*Math.sin(q+3.1),.05+.13*Math.cos(q+3.1)]; }
  o.piv=0; o.tour=0; o.huit=0; o.droit=.45; o.enfig=!!R.fig; o.eau=R.entre&&!R.fig;
  if(R.fig){ const F=R.fig, a36=!!F.tl, v=a36?volte(F):F.n==='cut'?cle(CUT,F.t):F.n==='spin'?cle(SPIN,F.t):F.n==='spinr'?cle(SPINR,F.t):cle(SNAP,F.t), g=ease((F.n==='cut'?(F.t-F.t0)*.36:F.vire&&!F.tc?F.t-.08:F.t)/.08), am=F.n==='cut'||rond360(F)||F.demi?1:lerp(.76,1.12,R.fig.f); o.rot=lerp(o.rot,v[1]>0?v[1]*am:v[1],g); o.phi=lerp(o.phi,v[2],g); o.acc=lerp(o.acc,clamp(v[3],0,1),g); o.lean=lerp(o.lean,v[4],g); o.droit=lerp(.45,v[5],g); o.piv=clamp(v[6],0,1)*g; o.av=[lerp(o.av[0],v[7],g),lerp(o.av[1],v[8],g)]; o.ar=[lerp(o.ar[0],v[9],g),lerp(o.ar[1],v[10],g)]; o.ang=v[11]; o.ouv=v[12]; o.tour=v.length>13?v[13]:0; o.huit=F.n==='cut'||rond360(F)||F.demi?1:0; o.peur=0; o.appui=0; return o; }
  const vise=!R.entre?(R.te<.36?lerp(-.10,.26,ease(R.te/.36)):.62):R.flot?.06*Math.sin(T*5.5)-.02:-Math.atan2(R.yv*.86*hp,125)+.05*Math.sin(T*2.1)-.03-.33*R.frein+.06*R.plus; o.rot=lerp(o.rot,clamp(vise,-1.12,.75),Math.min(1,dt*(R.elan>38?16:10)));
  o.peur=lerp(o.peur,!R.entre?.15:S.dansTube?clamp(.10+R.prof*.7+R.choc*4+bord(R)*.9,0,1):.05,Math.min(1,dt*6)); o.appui=w.bas||0; return o;
}
/* et il explose comme dans La Moule Volante (drawCrabHit) */
function crac(X,Y,a){
  const ep=a*2.9, pr=Math.min(ep/1.4,1), k=H/195*.95; if(pr>=1) return;
  for(const [R,N,cs,z] of [[70,14,[6,3,9,8],12],[44,9,[7,5,9],8],[22,6,[9,8],5]]){ const g=((1-pr)*z+1)*.62*k; for(let i=0;i<N;i++){ const an=i/N*6.2832+ep*.4, x0=Math.round(X+Math.cos(an)*R*pr*k-g/2), y0=Math.round(Y+Math.sin(an)*R*pr*k-g/2), G=Math.max(1,Math.round(g));
    for(let y=y0;y<y0+G;y++)for(let x=x0;x<x0+G;x++) if(x>=0&&x<W&&y>=0&&y<H) put(y*W+x,cs[i%cs.length]/10,CARAP); } }
}

/* ---------- gouttes et chiffres ---------- */
function goutte(X,Y,vx,vy,v,g=290){ if(parts.length<300) parts.push({w:(X-W/2)/SC+Cx,y:Y,vx,vy,v,g}); }
function gouttes(dt){ parts=parts.filter(p=>(p.v-=dt)>0); for(const p of parts){ p.vy+=p.g*dt; p.w+=p.vx*dt/SC; p.y+=p.vy*dt; const X=Math.round(xDe(p.w)),Y=Math.round(p.y); if(X>=0&&X<W&&Y>=0&&Y<H) put(Y*W+X,1,ECUME); } }
const CH={x:'0000110a040a11','+':'0004041f040400',0:'0e11111111110e',1:'040c040404040e',2:'0e11010204081f',3:'1f02040201110e',4:'02060a121f0202',5:'1f101e0101110e',6:'0608101e11110e',7:'1f010204080808',8:'0e11110e11110e',9:'0e11110f01020c',',':'00000000000408','/':'01020204080810'};
function chiffres(t,cy,e,barre,cxx,mat){ const larg=[...t].reduce((a,c)=>a+(c===','?3:6),-1)*e, x0=Math.round((cxx===undefined?W/2:cxx)-larg/2), P=[]; let x=x0;
  for(const c of t){ const g=CH[c]; for(let r=0;r<7;r++){ const b=parseInt(g.substr(r*2,2),16); for(let i=0;i<5;i++) if(b>>(4-i)&1) P.push([x+(c===','?i-1:i)*e,cy+r*e,e,e]); } x+=(c===','?3:6)*e; }
  if(barre) P.push([x0-e*2,cy+3*e,larg+e*4,e]);
  const r=(X,Y,w,h,l,m)=>{ const inv=miroir(); for(let y=Y;y<Y+h;y++)for(let q=X;q<X+w;q++) if(q>=0&&q<W&&y>=0&&y<H) put(y*W+(inv?W-1-q:q),l,m); }; const o=Math.max(1,e>>1);
  for(const p of P) r(p[0]-o,p[1]-o,p[2]+2*o,p[3]+3*o,0,ENCRE); for(const p of P) r(p[0],p[1],p[2],p[3],mat?(Math.round(.75*(RAMPES[mat].length-1))+.02)/(RAMPES[mat].length-1):1,mat||ECUME); }

/* un pavé de pixels, à l'endroit même quand l'image est retournée */
function pave(X,Y,w,h,l,m){ const inv=miroir(); for(let y=Y;y<Y+h;y++)for(let q=X;q<X+w;q++) if(q>=0&&q<W&&y>=0&&y<H) put(y*W+(inv?W-1-q:q),l,m); }
/* où il en est : une case par manœuvre différente, une petite mouette par mouette touchée. La dernière gagnée clignote */
const AILES=[[1,0],[2,0],[4,0],[5,0],[0,1],[3,1],[6,1]]; let allume_=[-9,-9];
function pastilles(X,Y){ const n=S.fait.length, m=S.mouettes, neuf=T-allume_[0]<.7&&(T*10|0)%2, neufM=T-allume_[1]<.7&&(T*10|0)%2;
  for(let i=0;i<SIM.SUITE.length;i++){ const x=X+i*7, oui=i<n, g=oui&&i===n-1&&neuf?1:0; pave(x-1-g,Y-1-g,7+2*g,7+2*g,0,ENCRE); pave(x-g,Y-g,5+2*g,5+2*g,oui?(g?1:.75):.22,oui?(g?ECUME:OR):GRIS); }
  for(let i=0;i<SIM.MOUETTES;i++){ const x=X+SIM.SUITE.length*7+4+i*10, oui=i<m, b=oui&&i===m-1&&neufM; for(const [a,c] of AILES) pave(x+a-1,Y+c,3,4,0,ENCRE); for(const [a,c] of AILES) pave(x+a,Y+1+c,1,2,oui?1:.35,oui?(b?ECUME:OR):GRIS); } }
/* la vague est finie : d'abord les points, puis chaque manœuvre différente et chaque mouette font monter le multiplicateur, une par une, de plus en plus vite, et le score grossit */
const DITS={tube:'tube',snap:'snap',cut:'roundhouse',air:'air 360',oop:'alley-oop',spin:'toupie',flot:'flotteur'}, OISEAU='<svg viewBox="0 0 9 5" shape-rendering="crispEdges" aria-hidden="true"><path fill="#1c0f4a" d="M1 0h7v1h1v3H6v1H3V4H0V1h1z"/><path fill="currentColor" d="M2 1h1v1H2zM3 1h1v1H3zM5 1h2v1H5zM1 2h1v1H1zM4 2h1v1H4zM7 2h1v1H7z"/></svg>'; let caisse=null;
function ouvreCaisse(){ caisse={S,q:[...S.fait,...Array(S.mouettes).fill('mouette')],i:0,t:0,suiv:1.15,de:S.brut,vers:S.brut,tr:9,pop:-9,fini:false};
  $('bonus').innerHTML=SIM.SUITE.map(q=>'<span data-q="'+q+'">'+DITS[q]+'</span>').join('')+Array(SIM.MOUETTES).fill('<span data-q="mouette">'+OISEAU+'</span>').join(''); $('bonus').hidden=true; boite.classList.add('compte','bilan'); }
function encaisse(muet){ const c=caisse, q=c.q[c.i++], e=[...$('bonus').querySelectorAll('[data-q="'+q+'"]:not(.oui)')][0]; if(e) e.classList.add('oui'); c.de=lerp(c.de,c.vers,Math.min(1,c.tr/.17)); c.vers=Math.round(S.brut*(5+c.i)/5); c.tr=0; c.pop=T; if(!muet){ tinte(c.i-1,1); pieces(6,.17); tremble(14); } }
function ferme_(){ const c=caisse, k=c.q.length; while(c.i<k) encaisse(true); c.fini=true; c.gros=T; c.pop=T; boite.classList.remove('compte'); if(k){ jackpot(k); secousse=T; tremble(k>6?[30,40,30,40,120]:[25,30,60]); const X=W/2,Y=H*.05+18*H/195; for(let i=0;i<14+k*7;i++){ const a=Math.random()*6.283,v=50+Math.random()*(70+k*14); eclats.push({x:X+(Math.random()-.5)*W*.2,y:Y,vx:Math.cos(a)*v*1.5,vy:Math.sin(a)*v-30,t:0,v:.5+Math.random()*.7,p:0}); } } verdict(); }
function compter(dt,haut){ const c=caisse; if(!c||c.S!==S) return; c.t+=dt; c.tr+=dt; if(c.t<.55) return; if($('bonus').hidden){ $('bonus').hidden=false; dire(''); }
  while(!c.fini&&c.t>=c.suiv){ if(c.i<c.q.length){ encaisse(); c.suiv+=c.i<c.q.length?Math.max(.17,.44-.035*c.i):.46; } else ferme_(); }
  const v=Math.round(lerp(c.de,c.vers,Math.min(1,c.tr/.17))), p=T-c.pop, or=c.fini&&c.q.length&&T-c.gros<1.3&&(T*11|0)%2, e=c.fini&&c.q.length&&p<.16?6:5, large=t=>[...t].reduce((a,q)=>a+(q===','?3:6),-1), X='x'+String((5+c.q.length)/5).replace('.',','), l1=large(String(S.total))*5, l2=c.q.length?large(X)*4+16:0, g=Math.round((W-l1-l2)/2); chiffres(String(v),haut-(e>5?3:0),e,false,g+(l1>>1),or?OR:undefined);
  if(c.i){ const z=p<.13?5:4, x='x'+String((5+c.i)/5).replace('.',','); chiffres(x,haut+35-7*z,z,false,g+l1+16+Math.round(large(x)*z/2),OR); } }

let volants=[];
function petits(dt){ volants=volants.filter(v=>(v.t+=dt)<.9); for(const v of volants) { if(v.x===undefined) v.x=xDe(v.d); const X=clamp(Math.round(v.x),24,W-(miroir()?112:24)); chiffres(String(v.p),Math.max(4,Math.round(v.y-v.t*26)),v.e||1,false,miroir()?W-1-X:X,v.m); } }

/* ---------- les petites mouettes de La Moule Volante : on les touche en l'air, elles doublent tout ---------- */
let eclats=[];
function mouette(X,Y,t,ph,rot,sonne){ vider(); const c=Math.cos(rot),n=Math.sin(rot), P=a=>a.map(([x,y])=>[GW/2+(x*c-y*n)*t,GH/2+(x*n+y*c)*t]), b=sonne?.12:Math.sin(ph)*.62+.16;
  for(const z of [1,-1]){ const x1=.30*z,x2=(.86)*z,x3=(1.42)*z,y1=-.10,y2=-.10-b*.72,y3=y2+.16+Math.max(-.3,b)*-.10; poly(P([[x1,y1-.12],[x2,y2-.11],[x3,y3],[x2,y2+.17],[x1,y1+.18]]),z>0?.75:.95,GRIS,.45); poly(P([[lerp(x2,x3,.5),lerp(y2,y3,.5)-.05],[x3,y3],[lerp(x2,x3,.42),lerp(y2,y3,.5)+.10]]),.4,NOIR); }
  poly(P([[-.40,-.12],[.05,-.24],[.48,-.10],[.62,.04],[.36,.20],[-.20,.22],[-.42,.06]]),1,PLUME,.45); poly(P([[-.30,-.34],[-.58,-.36],[-.70,-.20],[-.62,-.04],[-.36,-.02],[-.20,-.16]]),1.05,PLUME,.7);
  poly(P([[-.68,-.24],[-.98,-.14],[-.66,-.08]]),.8,BEC,.4); const e=P([[-.54,-.23]])[0], i=(e[1]|0)*GW+(e[0]|0); gl[i]=0; gm[i]=NOIR; coller(X,Y,{}); }
function rayons(X,Y,k){ for(let i=0;i<8;i++){ const a=i*.7854+.39, c=Math.cos(a), n=Math.sin(a); for(let q=13*k;q<19*k;q++){ const x=Math.round(X+c*q*1.25),y=Math.round(Y+n*q*.8); for(const [u,v] of [[0,0],[1,0],[0,1]]) if(x+u>=0&&x+u<W&&y+v>=0&&y+v<H) put((y+v)*W+x+u,.75,OR); } } }
function mouettes(dt,R){ const k=H/195;
  for(const m of R.v.mou){ const u=SIM.mouette(m,R.t); if(!m.pris){ if(u<-44/ZO||u>30/ZO||R.t<.2) continue; if(S.mouettes>=SIM.MOUETTES&&!m.vue) continue; m.vue=1; if(!m.cri&&u>-2.7*m.vm&&S.phase==='vague'){ m.cri=T; if(S.mouettes<SIM.MOUETTES) aaark(.7,1.18); } if(m.cri&&T-m.cri<1.1&&S.mouettes<SIM.MOUETTES&&((T-m.cri)*7|0)%2===0) rayons(xDe(R.D-u),yDe(R.D-R.u,.05+.86*(m.y+.05*Math.sin(3*R.t+m.ph)))-3*k,k); mouette(xDe(R.D-u),yDe(R.D-R.u,.05+.86*(m.y+.05*Math.sin(3*R.t+m.ph)))-3*k,12.5*k*Math.pow(ZO,.6),T*8+m.ph,.08*Math.sin(T*2+m.ph)); }
    else { const a=R.t-m.pris; if(a<1.6){ if(!m.chute) m.chute={X:xDe(R.D-u),Y:yDe(R.D-R.u,.05+.86*m.y)}; mouette(m.chute.X+70*k*a,m.chute.Y-95*k*a+210*k*a*a,12.5*k*Math.pow(ZO,.6),0,a*11,1); } } }
  eclats=eclats.filter(e=>(e.t+=dt)<e.v); for(const e of eclats){ e.vy+=(e.p?70:0)*dt; e.x+=e.vx*dt; e.y+=e.vy*dt; const x=Math.round(e.x),y=Math.round(e.y), q=e.p?[[0,0],[1,0],[2,e.t*9&1],[-1,0]]:[[0,0],[1,0],[-1,0],[0,1],[0,-1],...(e.t<.25?[[2,0],[-2,0],[0,2],[0,-2]]:[])]; for(const [a,b] of q){ const X=x+a,Y=y+b; if(X>=0&&X<W&&Y>=0&&Y<H) put(Y*W+X,e.p?.9:.7,e.p?PLUME:OR); } } }

/* ---------- la scène au ras de l'eau ---------- */
let trace=[];
function sillage(R,d,dt){                                                    // le bout de l'aile raye la face, l'eau emporte la ligne vers le haut
  if(S.phase==='vague'&&R.entre&&!R.flot&&!(R.fig&&(R.fig.tl?R.fig.t>.12&&!R.fig.recu:R.fig.n==='cut'?R.fig.t<3.1:rond360(R.fig)?R.fig.t<.98:R.fig.t>.16&&R.fig.t<.56))) trace.push(R.po?{d:d-.92*27*ZO*H/195*Math.cos(R.po.rot)/SC,q:.05+.86*R.y-27*ZO*H/195*(.13-.92*Math.sin(R.po.rot))/(HAUTEUR*VEX*SC*hDe(d)),t:0,b:1+R.po.appui*2+Math.min(1.2,R.el*.3)+1.8*R.frein}:{d:d-.9,q:.05+.86*R.y-.06,t:0}); for(const p of trace) p.t+=dt; while(trace.length&&trace[0].t>1.1) trace.shift();
  for(let i=1;i<trace.length;i++){ const A=trace[i-1],B=trace[i],xa=xDe(A.d),xb=xDe(B.d); if(xb<0||xb-xa>16||xb<=xa) continue; const f=1-A.t/1.1;
    for(let x=Math.max(0,Math.round(xa));x<Math.min(W,Math.round(xb));x++){ const k=(x-xa)/(xb-xa), y=Math.round(yDe(A.d,lerp(A.q,B.q,k)+.07*A.t)), e=y*W+x; if(y<1||y>=YB) continue; if(M[e]===MER){ L[e]+=.42*f*f; if(f>.55) L[e+W]+=.16*f;
        if(A.b&&A.t<.42){ const g=1-A.t/.42, ep=Math.round((1+1.6*g)*A.b); for(let z=0;z<ep;z++){ const i2=e+z*W; if(y+z<YB&&BAYER[((y+z)&3)*4+(x&3)]<g*1.25-z*.12) put(i2,.72+.28*g,ECUME); } } } } }
}
function ombre(X,Y,t,g){ for(let x=-Math.round(t*1.1);x<t*1.1;x++) for(let q=-5;q<6;q++){ const xx=Math.round(X+x),yy=Math.round(Y+t*.15+q),e=yy*W+xx, f=1-Math.hypot(x/(t*1.1),q/6); if(f>0&&xx>=0&&xx<W&&yy>=0&&yy<H&&M[e]!==BRUT&&BAYER[(yy&3)*4+(xx&3)]<f*1.8*g){ M[e]=MER; L[e]=.20; } } }
function vagueScene(dt){
  const R=S.ride; regarde(dt); poser(); camera(dt); VU.v=R.v; VU.t=R.t; VU.lv=leve(); VU.pic=false; VU.ech=ZO; VU.voile=1; VU.sens=miroir()?-1:1;
  const YB0=YB, SC0=SC; VU.fin=S.phase==='fin'&&S.issue!=='fini'?0:Math.max(0,R.t-R.v.clos-.55); const av=1+.84*ease(VU.fin/5.1)-.22*ease((VU.fin-5.0)/2.2), YF1=Yh+(YB0-Yh)*av, YB1=Math.round(YF1), SC1=SC0*av; YB=YB1; YF=YF1; SC=SC1; colonnes(); { const bas=H*(1.03-.205*ease((R.t-R.v.clos-.2)/3.2)), e=VU.fin>0?Math.max(0,YB1+3*H/195-bas-3.5*H/195)*(1-ease((VU.fin-5.6)/2.4)):0; R.lave=Math.max((R.lave||0)-dt*5*H/195,e); VU.eau=e; VU.lave=R.lave-e; } YB=YF=YB0; SC=SC0; fond(); YB=YB1; YF=YF1; SC=SC1; traineJeu(YB0,SC0); face(); raccord(); sillage(R,R.D-R.u,dt);
  const d=R.D-R.u, hp=HAUTEUR*VEX*SC*hDe(d), k=H/195, t=27*k*ZO*(1+(av-1)*.55), rnd=a=>(Math.random()-.5)*a, pluie=n=>Math.random()<dt*n; let X=W/2+(d-Cx)*SC0, Y=YB-(.05+.86*R.y)*hp+t*.10;
  if(S.phase==='vague'){
    mouettes(dt,R); const fr=bord(R); if(R.choc>.02||R.noye>.3){ X+=rnd(5); Y+=rnd(4); }
    if(R.roule) Y=lerp(Y,YB+5*k-(R.y-.13)*hp*.8,ease(R.roule/.7));                                                         // il file sur l'eau, juste devant la mousse
    const pc=posture(R,hp,dt); const nez=[Math.cos(pc.rot)*Math.cos(pc.tour)-Math.sin(pc.rot)*Math.sin(pc.tour)*Math.sin(pc.phi),Math.sin(pc.rot)*Math.cos(pc.tour)+Math.cos(pc.rot)*Math.sin(pc.tour)*Math.sin(pc.phi)]; if(pc.piv){ const z=.30*t*pc.piv; if(pc.huit){ X-=z*nez[0]; Y-=z*nez[1]; } else { X+=z*(1-Math.cos(pc.rot)); Y-=z*Math.sin(pc.rot); } }      // il pivote autour des pattes avant : c'est l'arrière qui vole
    const enVol=pc.enfig&&R.fig&&R.fig.t>.03, devant=!R.entre||enVol||R.lance>0||R.flot>0||R.tombe>0||R.roule>0||!S.dansTube&&(R.couvert<.02||R.y>.55&&R.a<.2);                      // au-dessus de la lèvre, il passe devant elle ; dans le tube, il est derrière
    arc(dt,R,X,Y,t,nez);
    if(!devant) for(let x=-Math.round(t*.85);x<t*.8;x++){ const xx=Math.round(X)+x, yy=Math.round(Y+t*(.12+.24*Math.abs(Math.sin(pc.phi)))+x*Math.sin(pc.rot)); for(let q=0;q<3;q++){ const e=(yy+q)*W+xx; if(xx>=0&&xx<W&&yy+q<YB&&M[e]===MER) L[e]=Math.max(0,L[e]-.13+.03*q); } }      // son ombre sur la face
    if(devant){ rideau(); if(R.roule) ombre(X,R.fig?YB+5*k+t*.05:Y,t,ease(R.roule/.7)*(R.fig?.6:1)); eventail(dt,R,X,Y,t,pc.rot,nez); crabe(X,Y,t,pc); } else { crabe(X,Y,t,pc); rideau(); eventail(dt,R,X,Y,t,pc.rot,nez); if(R.a>.1&&!R.cache) crabe(X,Y,t,{...pc,voile:.72}); }
    const qx=X-t*.92*Math.cos(pc.rot),qy=Y-t*.92*Math.sin(pc.rot)+t*.06;                                                    // la queue de la planche
    if(!R.entre&&R.te<.36){ if(pluie(60)) goutte(X+(Math.random()<.5?-1:1)*t*(.4+Math.random()*.2),Y+t*.15,rnd(60),-20-Math.random()*50,.3); }
    if(R.entre&&!R.flot){ const f=1+5*pc.appui+2.5*Math.abs(pc.rot)+.9*Math.min(5,R.el); for(let i=0;i<4;i++) if(pluie(22*f)) goutte(qx+Math.random()*6,qy,-60-Math.random()*(60+60*pc.appui),-15-Math.random()*(35+80*pc.appui),.30+.25*pc.appui); }
    if(R.frein>.15) for(let i=0;i<9;i++) if(pluie(58*R.frein)) goutte(qx+rnd(9),qy+rnd(4),40+Math.random()*150*R.frein,-50-Math.random()*170*R.frein,.35+Math.random()*.40);      // le stall : l'arrière laboure la face
    if(R.flot) for(let i=0;i<4;i++) if(pluie(50)) goutte(X+rnd(t*2),Y+t*.16,-30-Math.random()*90,rnd(60)-15,.3+Math.random()*.3);                                           // le flotteur : la crête s'effrite sous la planche
    if(fr>0) for(let i=0;i<3;i++) if(pluie(90*fr)) goutte(X+rnd(t*.8),R.y>.4?Y-t*.55:Y+t*.12,rnd(120)-30,R.y>.4?10+Math.random()*50:-30-Math.random()*80,.3);              // il frôle le plafond, ou le bouillon du bas
    if(R.roule) for(let i=0;i<5;i++) if(pluie(40)) goutte(X+rnd(t*2.2),Y+t*.1,rnd(140),-30-Math.random()*110,.3+Math.random()*.35);      // il file devant la mousse, ballotté
    if(S.dansTube&&pluie(20)) goutte(X-t*.5,Y+t*.12,-20,-20-Math.random()*30,.35);
  } else {
    const a=S.t-S.tFin;
    if(S.issue!=='fini'){ rideau(); const by=YB-hp*.42;                                                                      // crac ! puis la planche ressort toute seule
      crac(X,Y-t*.1,a);
      if(a>.35&&a<1.65){ const q=(a-.35)/1.3; crabe(W*.40+q*16,by-Math.sin(Math.PI*q)*H*.42,t,{seul:'planche',rot:q*9.4-.9,phi:1.1*Math.sin(q*9+1)}); if(a<.6) for(let i=0;i<3;i++) goutte(W*.40+rnd(16),by,rnd(80),-90-Math.random()*90,.7); }
      if(a>=1.65) crabe(W*.40+16,by+4+Math.sin(T*3.4+1)*1.2,t,{seul:'planche',rot:-.95+.06*Math.sin(T*2.6),phi:.9,coupe:Math.round(by+3)});
    } else {                                                                                                                 // la vague est finie : il file devant la mousse, il saute par-dessus juste avant qu'elle s'échoue, il retombe derrière, il s'assoit et il fête ça
      const q=clamp((a-.12)/.92,0,1), derriere=q>.52; if(!derriere) rideau();
      const y0=YB+5*k-(R.y-.13)*hp*.8, elan=ease(a/.12)*(1-ease((a-.12)/.10)), as=ease((a-1.35)/.6), P=POSES[as>.5?'assis':'plat'], t1=lerp(t,27*k*Math.sqrt(ZO),ease(q)), x1=lerp(X,W*.47,ease((a-.05)/1.25)), y1=lerp(y0,YB0+11*k,ease(q))+3*k*elan-52*k*4*q*(1-q)+(q>=1?Math.sin(T*2.3)*1.3*ease((a-1.04)/.5):0), vol=Math.sin(Math.PI*q), joie=as*ease((a-1.75)/.4)*(.5+.5*Math.cos(Math.min(6.283*2,(a%6)*2.6)));
      if(q>0&&!R.sauta){ R.sauta=1; bruit(500,1900,.22,.22); for(let i=0;i<26;i++) goutte(X+rnd(t*1.8),YB+4*k,rnd(150),-50-Math.random()*130,.5+Math.random()*.3); }
      if(q>=1&&!R.pose){ R.pose=1; bruit(1500,260,.30,.35); for(let i=0;i<34;i++) goutte(x1+rnd(t1*2),y1+t1*.10,rnd(210),-40-Math.random()*120,.4+Math.random()*.35); }
      if(q<=0) for(let i=0;i<4;i++) if(pluie(40)) goutte(X+rnd(t*2.2),y0+t*.1,rnd(140),-30-Math.random()*110,.3+Math.random()*.35);
      if(q>=1) for(let x=-Math.round(t1*.95);x<t1*.95;x++) for(let z=0;z<4;z++){ const xx=Math.round(x1+x),yy=Math.round(y1+t1*.13+z),e=yy*W+xx; if(xx>=0&&xx<W&&yy<H&&M[e]!==BRUT&&BAYER[(yy&3)*4+(xx&3)]<.8-z*.18){ M[e]=MER; L[e]=.16; } }      // son ombre sur l'eau
      crabe(x1,y1,t1,{...P,phi:lerp(P.phi,.86,vol),acc:lerp(P.acc,.95,Math.max(elan,vol*.6)),rot:-.72*Math.sin(Math.PI*Math.min(1,q*1.45))*(1-q)+.24*Math.sin(Math.PI*clamp((q-.55)/.45,0,1))+.05*Math.sin(T*1.9)*(q>=1?1:0),peur:0,eau:1,av:[P.av[0]+.04*joie+.06*vol,P.av[1]-.10*joie-.30*vol+.03*Math.sin(T*9)*joie],ar:[P.ar[0]-.04*joie-.06*vol,P.ar[1]-.10*joie-.28*vol+.03*Math.sin(T*9+2)*joie],ouv:P.ouv*(.3+.7*Math.abs(Math.sin(T*(joie>.2?9:1.3))))+.3*vol});
      if(derriere) rideau(); }
  }
  /* la gerbe, là où la lèvre touche l'eau, et la crête qui fume */
  for(let x=0;x<W;x++){ const C=COL[x], z=C.b; if(z>=0&&z<.10&&Math.random()<dt*7) goutte(x-3+Math.random()*8,YB-3-Math.random()*8,Math.random()*60-5,-(90+Math.random()*Math.random()*200)*(.75+.4*C.s),.95);      // l'impact : l'eau part vers le ciel
    if(C.a>-.3&&C.a<.25&&Math.random()<dt*.5) goutte(x,C.top,-20-Math.random()*30,-25-Math.random()*25,.5,60); }
  if(S.phase==='vague'&&jeuNo<5&&!R.roule&&!R.bout){ const d=R.dit||(R.dit={}), une=(k,ok,t)=>{ if(ok&&!d[k]&&T>(R.libreT||0)){ d[k]=1; R.libreT=T+4.6; dire(t,3.8); } };      // on apprend une chose à la fois, quand elle sert
    une('va',R.te>1.9,'joystick vers l\'avant : il accélère'); une('air',d.va&&R.u<-1&&!R.plat&&!R.fig,'F et D : en haut il s\'envole, en bas il tourne'); une('bt',d.air&&(S.snaps||0)>0&&!S.dansTube&&!R.fig&&R.te>9,'un snap parti d\'en bas rapporte bien plus'); une('cut',R.plat&&!R.fig,'sur l\'épaule : F et D il tourne, P le roundhouse');
    une('suite',R.fig&&R.fig.n==='cut'&&R.fig.t>1.2&&R.fig.t<1.6&&S.cuts>1&&!R.fig.suite,'F ou D avant la lèvre : il repart en tournant'); une('frein',d.va&&R.u<4&&R.air>3.5&&!S.tubes,'vers la mousse : frein à main, le tube le rattrape'); une('mou',d.air&&!S.mouettes&&R.te>11&&!R.fig,'touche une mouette en l\'air : ton score grossit à la fin'); une('var',d.cut&&S.fait.length<5&&R.te>16&&!S.dansTube&&!R.fig,'varie : chaque nouvelle manœuvre fait grossir ton score à la fin'); }
  gouttes(dt); petits(dt); const haut=Math.round(H*.05), n=v=>String(Math.round(v)), calé=v=>Math.max(5+9*String(Math.round(v)).length,Math.round(W*.09));
  if(S.phase==='vague'){
    if(S.dansTube&&S.pts>=1){ const c=R.critique||0, m=c>.25?((T*(c>=1?7:4))%1<.62?ALERTE:PLUME):R.couvert<1?0:OR; chiffres(n(S.pts),haut+(c>=1&&(T*14|0)%2),R.prof>.55||c>.25?4:3,false,undefined,m); }        // blanc : le bec dépasse ; or : recouvert ; rouge : la mousse le touche, il faut sortir
    else if(T-sortieT<1.4) chiffres(n(S.dernier),haut,(T*10|0)%2&&T-sortieT<.5?4:3,false,undefined,OR);
    if(S.total) chiffres(n(S.total),Math.round(H*.055),3,false,calé(S.total)); if(S.total||S.mouettes) pastilles(6,Math.round(H*.055)+28); }
  if(S.phase==='fin') compter(dt,haut);
}

/* =====================================================================================
   L'ACCUEIL : un pic vu de la plage, au couchant. Le crabe attend au large, assis sur sa planche. Les vagues arrivent de l'horizon, le soulèvent, passent devant lui, lèvent au milieu
   et déroulent des deux côtés. On touche le côté où on veut partir : il se couche, il rame, et la prochaine le prend. L'image s'approche pendant ce temps, si bien que
   la dernière image de l'accueil est la première de la course.
   ===================================================================================== */
const grandeur=v=>v.avant===undefined?v.taille:lerp(v.avant,v.taille,ease((S.t-v.depuis)/.7));      // sa hauteur, quand la vraie vague vient de remplacer celle qu'on voyait au loin
const LARGE=.64, PETITE=.82, JETTE=.95, LENT=.62;                                      // sa taille au large par rapport au jeu ; les vagues qui passent, plus petites que celle qu'on prend ; JETTE : combien de secondes après l'avoir soulevé la lèvre bascule ; LENT : de loin, une grande vague tombe au ralenti, c'est ce qui donne à la lèvre son arrondi
const loin=q=>q<=0?1/(1-.21*q):1/Math.max(.12,1-.085*q-.0011*q*q);      // où en est la vague, q secondes après l'avoir soulevé : 0 l'horizon, 1 le crabe, au-delà c'est devant lui
const dressee=q=>q<0?LEV0*(.72+.28*ease((q+7)/7)):lerp(LEV0,1,ease(q/1.55));      // la vague qu'il prend, réglée sur le début de la course
const gonfle=q=>.20+.06*ease((q+9)/9)+.74/(1+Math.exp(-(q+.30)/.60));       // celles qui passent : une bosse au loin, qui se redresse doucement en approchant
let poseA=null;
function fleche(X,Y,t,d){ vider(); const P=a=>a.map(([x,y])=>[GW/2+x*t*d,GH/2+y*t]); poly(P([[-.42,-1],[.10,-1],[.72,0],[.10,1],[-.42,1],[.20,0]]),1,PLUME,.75); coller(X,Y,{}); }
function accueil(dt){
  VU.fin=0;
  const haut_=H>W, k=haut_?W/150:H/195, f=S.phase==='plonge'; let m=0, h=S.t, q=0; VU.sens=miroir()?-1:1;
  if(f){ const D=S.tEntree-S.tPlonge, a=S.tPlonge, b=S.choix.ta-SIM.APPROCHE; q=clamp((S.t-a)/D,0,1); const q2=q*q,q3=q2*q; h=(2*q3-3*q2+1)*a+(q3-2*q2+q)*D+(3*q2-2*q3)*b+(q3-q2)*D; m=ease(q*.98+.02*q); }      // le temps file jusqu'à elle, et reprend son cours juste quand elle arrive
  const zm=Math.pow(LARGE,1-m)*lerp(Math.pow(ZO,.75),ZO,m), SC0=10.3*k*zm, y0=haut_?H*.345:H*lerp(.40,.415,m), yc=haut_?H*.345+.185*W/.77:H*lerp(.585,.685,m), fini=f&&q>=1; Yh=Math.round(y0); YF=yc; YB=Math.round(yc); SC=SC0; Cx=0;
  const V=S.vagues.map(v=>({v,q:h-v.ta+SIM.APPROCHE})).filter(o=>o.q>-34&&o.q<11).sort((a,b)=>a.q-b.q);
  fond({zm}); traine(V,y0,yc,SC0);
  const vague=o=>{ const e=loin(o.q); VU.v=o.v;  VU.pic=true; VU.ech=zm*e; VU.suivie=f&&o.v===S.choix; VU.m=VU.suivie?m:0; VU.t=lerp((o.q-JETTE)*LENT,o.q-SIM.APPROCHE,VU.m); VU.lv=lerp(gonfle(o.q),dressee(o.q),VU.m); VU.voile=lerp(ease((e-.10)/.62),VU.suivie?1:0,m); YF=y0+(yc-y0)*e; YB=Math.round(YF); SC=SC0*e; if(YB-Yh<4||YB>H*1.6) return; colonnes(); face(); raccord(); let a=-9; for(let x=0;x<W;x+=4) if(COL[x].a>a) a=COL[x].a; if(a>-1.1) rideau(); };
  for(const o of V) if(o.q<=0||f&&o.v===S.choix) vague(o);
  /* le crabe : la vague le soulève en passant */
  YF=yc; YB=Math.round(yc); SC=SC0; const t=27*k*zm, P=POSES; let haut=0; for(const o of V) haut=Math.max(haut,(.05+.86*1.05)*HAUTEUR*VEX*SC0*grandeur(o.v)*o.v.base*lerp(PETITE,1,f&&o.v===S.choix?m:0)*lerp(gonfle(Math.min(0,o.q)),dressee(Math.min(0,o.q)),f&&o.v===S.choix?m:0)*Math.exp(-Math.pow(o.q/(o.q<0?1.05:.55),2)));
  if(!poseA) poseA={...P.assis,av:[...P.assis.av],ar:[...P.assis.ar],rot:0,peur:0,tour:0}; const o=poseA, c=f?ease((q-.12)/.34):0, tq=T*17, se=Math.max(0,Math.sin(T*.55))**6, w=1-Math.exp(-dt*12);      // se : de temps en temps il lève la pince
  const B={phi:lerp(P.assis.phi,P.rame.phi,c),acc:lerp(P.assis.acc,P.rame.acc,c),lean:lerp(.05*Math.sin(T*.9),P.rame.lean,c),ang:lerp(P.assis.ang,P.rame.ang,c),ouv:lerp(P.assis.ouv*(.25+.6*se*Math.abs(Math.sin(T*8))),P.rame.ouv,c),rot:lerp(.05*Math.sin(T*1.6)-.03*haut/k*.2,-.10,c)};
  for(const n in B) o[n]+=(B[n]-o[n])*w; const mel=(a,b)=>a.map((v,i)=>v+(b[i]-v)*w); o.av=mel(o.av,[lerp(P.assis.av[0]+.03*se,.48+.12*Math.sin(tq),c),lerp(P.assis.av[1]+.12-.16*se,.05+.13*Math.cos(tq),c)]); o.ar=mel(o.ar,[lerp(P.assis.ar[0],-.44+.12*Math.sin(tq+3.1),c),lerp(P.assis.ar[1]+.14,.05+.13*Math.cos(tq+3.1),c)]);
  o.regard=f?1:Math.sin(T*.43)>.3?1:Math.sin(T*.43)<-.3?-1:o.regard===undefined?1:o.regard; o.eau=1; o.tour=f&&S.cote===1?Math.PI*(1-ease(q/.36)):0;      // de l'autre côté : il fait d'abord pivoter sa planche
  const X=W/2, Y=yc-haut+t*.10; let pied=H; for(const v of V) if(v.q>0&&v.q<3.2&&!(f&&v.v===S.choix)) pied=Math.min(pied,Math.round(y0+(yc-y0)*loin(v.q))-1); o.coupe=pied<H?pied:undefined; if(haut<3*k&&pied===H) ombre(X,Y+1,t*.9,.8);
  if(f&&q>.25) for(let i=0;i<4;i++) if(Math.random()<dt*26) goutte(X-t*(.7+Math.random()*.5),Y+t*.10,-30-Math.random()*50,-20-Math.random()*50,.3);
  crabe(X,Y,t,o);
  for(const o of V) if(o.q>0&&!(f&&o.v===S.choix)) vague(o);
  YF=yc; YB=Math.round(yc); SC=SC0; VU.sens=miroir()?-1:1; Cx=0; gouttes(dt);
  if(!f){ for(let i=0;i<2;i++){ const u=(T*(7+3*i)+i*170+60)%(W+120)-60; mouette(W-u,H*(.13+.10*i)+3*k*Math.sin(T*.8+i),7.5*k,T*6.5+i*2,.05*Math.sin(T+i)); }
    if(!menu) for(const d of [-1,1]) if(!SIM.SPOTS[spot].dir||SIM.SPOTS[spot].dir===d) fleche(W/2+d*(W*.375+3*k*Math.max(0,Math.sin(T*3.2))),H*.525,8.5*k,d); }
}

/* ---------- une image ---------- */
function peindre(){ for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){ if(M[i]===BRUT) continue; const r=RAMPES[M[i]],n=r.length,q=(L[i]*(n-1)+BAYER[(y&3)*4+(x&3)])|0; buf[i]=r[q<0?0:q>=n?n-1:q]; } cx.putImageData(img,0,0); }
function dessiner(dt){
  if(S.phase==='attente'||S.phase==='plonge') accueil(dt); else vagueScene(dt); if(AM.pluie) orage(dt); peindre();
  if(miroir()){ vx.save(); vx.setTransform(-1,0,0,1,W,0); } const q=T-secousse; if(q<.13) vx.drawImage(toile,1,1,W-2,H-2,(Math.random()*3|0)-1,(Math.random()*3|0)-1,W,H); else vx.drawImage(toile,0,0); if(miroir()) vx.restore();
  balayer(dt); commandes(); animeLogo(); animeCartes();
}
const miroir=()=>S.cote===1&&S.phase!=='attente';
/* une déferlante balaie l'écran de gauche à droite : elle couvre une scène qui bouge encore, la suivante est déjà en mouvement quand elle la découvre */
const COUPE=.275, FINB=.66; const vc=document.createElement('canvas'), vcx=vc.getContext('2d'); let vimg,vbuf;
function balayer(dt){
  if(bal){ bal.t+=dt; if(bal.t>=COUPE&&!bal.fait){ bal.fait=true; bal.t=COUPE; nouvelle(); } if(bal.t>FINB) bal=null; }
  const t=bal?bal.t:-1; if(t<=0||t>FINB) return;
  const k=H/195, av=lerp(-50*k,W+75*k,t/.255), ar=lerp(-85*k,W+60*k,(t-.295)/(FINB-.295)), E1=RAMPES[ECUME], E2=RAMPES[NAPPE];
  for(let y=0,i=0;y<H;y++){ const f=av+(brDoux(y*.9,T*9)-.5)*52*k+Math.sin(y*.05/k+1)*12*k, g=ar+(brDoux(y*.8+40,T*6)-.5)*60*k+Math.sin(y*.04/k)*14*k;
    for(let x=0;x<W;x++,i++){ const u=f-x, w=x-g; let c=0;
      if(u>0&&w>0){ const b=BAYER[(y&3)*4+(x&3)], n=.62*br(x*.75-av*.55,y*1.15+T*20)+.38*fi(x*.8-av*.9,y*1.3);
        const trou=clamp(1-w/(46*k),0,1); if(trou>0&&n<trou*.95-.12){ if(w>7*k&&n>trou*.55-.10){ const l=.42+.4*n; c=E2[Math.min(8,(l*8+b)|0)]; } } else { const l=clamp(.50+.62*(n-.28)+(u<4*k?.4:0)-.25*trou,.1,1); c=E1[Math.min(7,(l*7+b)|0)]; } }
      else if(u<=0&&u>-26*k&&fi(x*2.3-av*2,y*2.3)>.62-u/(26*k)*.36) c=E1[7];
      vbuf[i]=c; } }
  vcx.putImageData(vimg,0,0); vx.drawImage(vc,0,0);
}

/* ---------- évènements ---------- */
/* le téléphone vibre quand ça tape fort (les iPhone ne savent pas le faire depuis une page web) */
const tremble=m=>{ if(m&&!FILM&&navigator.vibrate) try{ navigator.vibrate(m); }catch(e){} };
/* sur chaque spot, seule sa meilleure vague compte */
function inscrit(i,v){ if(!(v>0)) return false; const l=notes[i].slice(); l.push(v); l.sort((a,b)=>b-a); l.length=1; const mieux=String(l)!==String(notes[i]); notes[i]=l; if(mieux) try{ localStorage.setItem('cv_points45',JSON.stringify(notes)); }catch(e){} return mieux; }
const mesNotes=()=>tab&&tab.mes&&tab.mes.slice(0,SPOTS.length)||notes, somme=l=>l.reduce((a,v)=>a+v,0), total=()=>somme(mesNotes().map(somme));
function lire(){
  for(const e of S.ev.splice(0)){
    if(e.n==='depart'){ bruit(700,2600,.5,.35); if(poseA) S.ride.po={...poseA,av:[...poseA.av],ar:[...poseA.ar],tour:0,ay:0,yv:S.ride.yv}; poseA=null; dire(''); $('rec').textContent=''; vise=vise||[sensX(),MJ.y]; }
    else if(e.n==='points'){ const q=S.ride&&S.ride.fig; if(q&&q.demi&&!q.recu){ garde+=e.p; continue; } e.p+=garde; garde=0; if(e.p>0) volants.push({p:'+'+e.p,d:e.d+.6,y:yDe(e.d,.05+.86*Math.min(1.25,e.y))-19,t:0,e:e.p>=700?4:e.p>=250?3:2}); note(360+Math.min(700,e.p)); }
    else if(e.n==='neuf'){ allume_[0]=T; tinte(e.k-1,.55); const v=volants[volants.length-1]; if(e.quoi!=='tube'&&v&&v.t<.05) v.m=OR; }
    else if(e.n==='mouette'){ const X=xDe(e.d),Y=yDe(e.d,.05+.86*e.y)-8; allume_[1]=T; tinte(e.k-1,.8); dire('mouette '+e.m+' sur '+SIM.MOUETTES+' !',1.8); secousse=T; aaark(); tremble([14,40,14]); for(let i=0;i<16;i++) eclats.push({x:X,y:Y,vx:(Math.random()-.5)*130,vy:-20-Math.random()*70,t:0,v:.7+Math.random()*.6,p:1}); for(let i=0;i<8;i++){ const a=i/8*6.283; eclats.push({x:X,y:Y,vx:Math.cos(a)*95,vy:Math.sin(a)*95,t:0,v:.42}); } }
    else if(e.n==='non'){ dire('pas dans le tube : il redescend',1.4); bruit(900,300,.14,.12); }
    else if(e.n==='stall') bruit(1500,160,.60,.65);
    else if(e.n==='cache'&&S.dansTube){ dire('trop profond ! joystick vers l\'avant',1.6); tremble([45,70,45,70,45,70,45,70,45,70,45]); }
    else if(e.n==='ressort'&&navigator.vibrate) navigator.vibrate(0);
    else if(e.n==='rate'){ dire({levre:'la tête dans la lèvre !',bas:'la planche accroche !'}[e.de],1.8); secousse=T; tremble(60); bruit(500,3000,.9,.6); const X=xDe(e.d),Y=yDe(e.d,.05+.86*S.ride.y); for(let i=0;i<70;i++) goutte(X+(Math.random()-.3)*40,Y+(Math.random()-.5)*30,60+Math.random()*260,-20-Math.random()*90,.3+Math.random()*.5,160); }
    else if(e.n==='ferme'){ if(!S.ecume) dire('une dernière sur la mousse !',2.4); secousse=T; bruit(420,110,1.8,.8); }
    else if(e.n==='recu'){ const X=xDe(e.d),Y=S.ride.roule?YB:yDe(e.d,.86); tremble(16); secousse=T; bruit(1500,260,.35,.5); for(let i=0;i<46;i++) goutte(X+(Math.random()-.6)*46,Y+Math.random()*8,(Math.random()-.62)*230,-40-Math.random()*130,.35+Math.random()*.4); }
    else if(e.n==='ressort'){ bruit(500,3200,.5,.45); const X=xDe(e.d),Y=yDe(e.d,.05+.86*S.ride.y); for(let i=0;i<60;i++) goutte(X+(Math.random()-.4)*40,Y+(Math.random()-.5)*26,60+Math.random()*230,-20-Math.random()*90,.3+Math.random()*.45,160); }
    else if(e.n==='spin'||e.n==='spinr'){ dire((e.n==='spin'?'toupie':'reverse')+(e.final?' finale !':' !').replace('finale',e.n==='spin'?'finale':'final'),e.final?2:1.2); if(e.final) tremble([30,40,60]); bruit(700,3000,.55,.42); }
    else if(e.n==='cut'){ dire('roundhouse !',1.6); bruit(2600,340,.95,.5); }
    else if(e.n==='rebond'){ const X=xDe(e.d),Y=yDe(e.d,.93); secousse=T; tremble(Math.round(18+30*e.f)); bruit(3200,420,.42,.40+.35*e.f); bruit(260,70,.22,.5*e.f); for(let i=0;i<44;i++) goutte(X-8+(Math.random()-.5)*40,Y+(Math.random()-.5)*8,(Math.random()-.6)*200,-50-Math.random()*170,.35+Math.random()*.5); }
    else if(e.n==='flot') bruit(2600,1500,1.2,.28);
    else if(e.n==='quitte'){ const X=xDe(e.d),Y=yDe(e.d,.95); bruit(1800,300,.4,.4); for(let i=0;i<34;i++) goutte(X+(Math.random()-.5)*54,Y,(Math.random()-.5)*110,-20-Math.random()*70,.35+Math.random()*.3); }
    else if(e.n==='snap'||e.n==='air'||e.n==='oop'){ const pl=e.cr>.72&&!e.demi; tremble(e.final?[35,40,70]:e.f*.5+(e.P||0)*.8>.55?Math.round(12+44*Math.min(1,e.f*.4+(e.P||0)*.7)):0); if(e.final){ dire(e.n==='oop'?'alley-oop final !':e.n==='air'?'air final !':'coup final !',2); e.f=Math.min(1.35,e.f+.45); } else if(e.n!=='snap') dire((e.demi?'roundhouse + ':e.sorti?'sortie de tube + ':'')+(e.n==='oop'?'alley-oop':'air 360')+(pl&&!e.sorti?' en pleine lèvre !':' !'),e.demi||e.sorti?1.8:1.3); else if(e.bt>.5) dire('bottom turn + snap'+(pl?' en pleine lèvre !':' !'),1.5); else if(pl) dire('snap en pleine lèvre !',1.3); if(!e.final&&!e.demi) e.f=Math.min(1.35,.45*e.f+.45*(e.bt||0)+.50*(e.cr||0)); const R=S.ride, hp=HAUTEUR*VEX*SC*hDe(e.d), Y=e.ecume?YB-.35*hp:YB-.93*hp; secousse=T; bruit(3200,420,.42,.40+.35*e.f); bruit(260,70,.22,.5*e.f);
      for(let i=0;i<40+70*e.f;i++){ const an=.75+Math.random()*1.65, v=(70+Math.pow(Math.random(),.6)*210)*(.55+.5*e.f); if(parts.length<520) parts.push({w:e.d+(Math.random()-.5)*2.2,y:Y+(Math.random()-.5)*5,vx:Math.cos(an)*v+40,vy:-Math.sin(an)*v,v:.55+Math.random()*.65,g:290}); } }
    else if(e.n==='sortie'&&e.p<20) continue;                                  // un frôlement n'est pas une sortie de tube
    else if(e.n==='sortie'||e.n==='crache'){ if(e.n==='sortie') sortieT=T; bruit(500,3800,.9,.5); const R=S.ride; for(let i=0;i<80;i++){ const d=Math.max(0,R.D+1-(Math.random()+Math.random()+Math.random())*2.2); goutte(xDe(d),yDe(d,.38+(Math.random()+Math.random()-1)*.26),40+Math.random()*Math.random()*260,-10+(Math.random()-.5)*50,.4+Math.random()*.5,60); } }
    else if(['mousse','levre','bas','fini'].includes(e.n)){ finT=T; const rate=e.n!=='fini'; if(rate) bruit(900,140,1.1,.8);
      const neuf=!FILM&&inscrit(S.spot,S.total);
      finTxt={S,neuf}; ouvreCaisse();
      window.__trace={spot:S.spot,cote:S.cote,trace:S.trace,score:S.total,vol:S.ride.v.mou.reduce((a,m)=>(a[m.i]=[m.tm,m.y,m.vm,m.ph].map(x=>Math.round(x*1000)),a),[])}; }
  }
}

/* ---------- les pouces : un joystick fixe, trois boutons ----------
   L'écran est coupé en deux : d'un côté c'est le joystick, qui ne bouge jamais de sa place, la boule va vers le pouce ; de l'autre, c'est le bouton le plus proche. On n'a donc jamais à regarder ses doigts. */
const MJ={id:null,x:0,y:0,bx:0,by:0,dx:0,dy:0}, RAY=46, appuis=new Map(), touches=new Set(), BT=[$('ba'),$('bb'),$('bc')], ET=[$('la'),$('lb'),$('lc')], base=$('base'), boule=$('boule'); let droitier=true, montre=null;
try{ droitier=localStorage.getItem('crabe-vitesse-pouces')!=='1'; }catch(e){}
const sensX=()=>S.cote===1?-MJ.x:MJ.x;                                        // sur la droite l'image est retournée : l'épaule est de l'autre côté
/* des dessins en pixels : une lumière venue d'en haut, un contour à l'encre */
function rond(c,n,f){ c.width=c.height=n; const g=c.getContext('2d'), I=g.createImageData(n,n), B=new Uint32Array(I.data.buffer); for(let y=0;y<n;y++)for(let x=0;x<n;x++){ const q=f((x+.5-n/2)/(n/2),(y+.5-n/2)/(n/2),x,y); if(q) B[y*n+x]=(q[1]*255)<<24|teinte(q[0])&0xffffff; } g.putImageData(I,0,0); }
const LET={F:['11111','11000','11000','11110','11000','11000','11000'],D:['11110','11011','11011','11011','11011','11011','11110'],P:['11110','11011','11011','11110','11000','11000','11000']};
rond(base,58,(u,v)=>{ const d=Math.hypot(u,v); if(d>1) return 0; if(d>.93) return ['#1c0f4a',.75]; if(d>.80) return [v<-.15*u?'#fff2ea':'#ecc8e2',.55]; if(d>.75) return ['#1c0f4a',.45];
  for(const [a,b] of [[0,-1],[0,1],[1,0],[-1,0]]){ const p=u*a+v*b,q=Math.abs(u*b-v*a); if(p>.50&&p<.66&&q<(.66-p)*1.1) return ['#fff2ea',.75]; } return ['#160c40',.34]; });
rond(boule,30,(u,v)=>{ const d=Math.hypot(u,v); if(d>1) return 0; if(d>.88) return ['#1c0f4a',1]; const l=1-Math.hypot(u+.30,v+.38); return [l>.62?'#ffa878':l>.28?'#ff6238':l>-.05?'#e83a22':l>-.35?'#cc2612':'#821a18',1]; });
const bouton=(c,ch,T1)=>rond(c,36,(u,v,x,y)=>{ const d=Math.hypot(u,v*1.02+.04), e=Math.hypot(u,v*1.02-.06); if(d>.90&&e>.96) return 0; if(d>.90) return ['#1c0f4a',1]; if(d>.80) return ['#1c0f4a',1]; const i=((x-13)/2)|0,j=((y-10)/2)|0; if(x>=13&&y>=10&&i<5&&j<7&&LET[ch][j][i]==='1') return ['#1c0f4a',1]; return [d>.70?(v<0?T1[0]:T1[2]):v<-.42&&Math.abs(u)<.42?T1[0]:T1[1],1]; });
bouton(BT[0],'F',['#ffb3d4','#ff5fa2','#d01f78']); bouton(BT[1],'D',['#fff0b0','#ffd45c','#ff9f4e']); bouton(BT[2],'P',['#d9fff0','#6fe3c4','#2a9d8f']);
function placer(){                                                            // où tout se tient au repos, selon la main choisie
  const w=boite.clientWidth,h=boite.clientHeight,x=v=>droitier?v:w-v; MJ.bx=x(92); MJ.by=h-84; (droitier?[[210,64],[130,94],[50,64]]:[[50,64],[130,94],[210,64]]).forEach(([dx,dy],i)=>{ const b=BT[i],e=ET[i]; b.cx=droitier?w-dx:dx; b.cy=h-dy; b.style.left=b.cx-36+'px'; b.style.top=b.cy-36+'px'; e.style.left=b.cx+'px'; e.style.top=b.cy+34+'px'; });
  boite.classList.toggle('inverse',!droitier); $('inv').textContent='joystick : '+(droitier?'gauche':'droite'); poser2(); }
const poser2=()=>{ base.style.transform=`translate(${MJ.bx-58}px,${MJ.by-58}px)`; boule.style.transform=`translate(${MJ.bx+MJ.dx-30}px,${MJ.by+MJ.dy-30}px)`; };
function commandes(){ const oui=S.phase==='vague'&&!(S.ride.roule&&(S.ecume||S.ride.t>S.ride.v.fin-.2))||S.phase==='plonge'; if(oui!==montre){ montre=oui; $('cmd').style.opacity=oui?1:0; if(!oui) lacheTout(); } const R=S.ride, dort=S.phase==='plonge'||S.phase==='vague'&&(R.t<SIM.DEBOUT-.25||(S.dansTube||R.cache)&&R.couvert>(dortVu?.35:.6)&&!R.fig&&!R.bout); if(dort!==dortVu){ dortVu=dort; $('cmd').className=dort?'attend':''; } const zone=S.phase!=='vague'||!R||dort?0:(R.fig&&R.fig.n!=='cut'&&zoneVue!==null?zoneVue&1:R.vol?0:1)+((R.bout||R.roule)&&!S.finale||R.roule?4:R.plat&&R.t<R.v.clos-2.9?2:0); if(zone!==zoneVue){ zoneVue=zone; [...(zone&1?['toupie','reverse']:['alley-oop','360']),zone&4?'coup final':zone&2?'roundhouse':'snap'].forEach((n,i)=>{ ET[i].textContent=n; ET[i].className=zone&4||(i<2?zone&1:zone>1)?'plat':''; }); } const c=S.phase==='attente'&&!menu||S.phase==='fin'&&S.t-S.tFin>1.3; if(c!==montreInv){ montreInv=c; $('inv').style.opacity=c?1:0; $('inv').style.pointerEvents=c?'auto':'none'; } }
let montreInv=null, zoneVue=null, dortVu=null, vise=null, FILM=null;
function manche(pose){                                                            // de la position du pouce à la commande
  let x=MJ.dx/RAY,y=-MJ.dy/RAY; const d=Math.hypot(x,y); if(d<.14){ x=y=0; } const q=v=>Math.round(clamp(v*1.08,-1,1)*16); x=q(x); y=q(y);
  if(touches.size){ x=16*((touches.has('ArrowRight')?1:0)-(touches.has('ArrowLeft')?1:0)); y=16*((touches.has('ArrowUp')?1:0)-(touches.has('ArrowDown')?1:0)); }
  MJ.x=x; MJ.y=y; vise=[sensX(),y,pose||vise&&vise[2]]; }
function bouge(P,pose){ const x=P.x-MJ.bx,y=P.y-MJ.by, f=Math.min(1,RAY/Math.max(1,Math.hypot(x,y))); MJ.dx=x*f; MJ.dy=y*f; poser2(); manche(pose); }
let dernierTic=-1, dansTic=0;
function presse(id,k){ if(FILM) return; if(S.tic===dernierTic){ if(++dansTic>2) return; } else { dernierTic=S.tic; dansTic=0; } appuis.set(id,k); BT[k].classList.add('bas'); S.bouton(k); }
function note5(c,e){ const b=ENL&&ENL.brut; if(!b||ENL.fini||b.length>21990||S.phase!=='vague') return; const P=pt(e); b.push(c,Math.round(e.timeStamp-(ENL.t0||(ENL.t0=e.timeStamp))),Math.round(P.x*10),Math.round(P.y*10),Math.min(999,Math.round((e.width||0)*10))*1000+Math.round((e.pressure||0)*100)); }      // 0 le joystick bouge, 1 il est pris, 2 lâché, 3 un bouton, 4 lâché
function touchette(e,P){ if(!ENL||!ENL.mains) return; let i=0,m=1e9; BT.forEach((b,j)=>{ const d=Math.hypot(P.x-b.cx,P.y-b.cy); if(d<m){ m=d; i=j; } }); ENL.mains.push([i,Math.round((P.x-BT[i].cx)*10),Math.round((P.y-BT[i].cy)*10),-1,e.pointerId,e.timeStamp]); }
function lacheManche(){ MJ.id=null; MJ.dx=MJ.dy=0; placer(); manche(); }
function lacheTout(){ if(MJ.id!==null) lacheManche(); for(const k of appuis.values()) BT[k].classList.remove('bas'); appuis.clear(); }
boite.addEventListener('pointerdown',e=>{ if(e.target.closest('button,#classement')) return; const P=pt(e); if(ENL&&(e.pointerType!=='touch'||!e.isTrusted)) ENL.doigt=false; try{ boite.setPointerCapture(e.pointerId); }catch(x){}
  if(S.phase==='attente'){ if(!menu&&!(bal&&bal.t<.42)){ partir(P.x<boite.clientWidth/2?1:0); if(e.pointerType==='touch') auLever=true; } return; }
  if(S.phase==='fin'){ relancer(); return; }
  if((P.x<boite.clientWidth/2)===droitier){ if(MJ.id===null){ MJ.id=e.pointerId; bouge(P,true); } }
  else if(S.phase==='vague') touchette(e,P), presse(e.pointerId,BT.map((b,i)=>[Math.hypot(P.x-b.cx,P.y-b.cy),i]).sort((a,b)=>a[0]-b[0])[0][1]); });
boite.addEventListener('pointerdown',e=>{ if(!e.target.closest('button,#classement')) note5(e.pointerId===MJ.id?1:3,e); });
boite.addEventListener('pointermove',e=>{ if(e.pointerId===MJ.id){ note5(0,e); bouge(pt(e)); } });
const lever=e=>{ note5(e.pointerId===MJ.id?2:4,e); if(e.pointerId===MJ.id) lacheManche(); else if(appuis.has(e.pointerId)){ const M=ENL&&ENL.mains; if(M) for(let i=M.length-1;i>=0;i--) if(M[i][4]===e.pointerId&&M[i][3]<0){ M[i][3]=Math.min(9999,Math.max(0,Math.round(e.timeStamp-M[i][5]))); break; } const k=appuis.get(e.pointerId); appuis.delete(e.pointerId); BT[k].classList.remove('bas'); } }; boite.addEventListener('pointerup',lever); boite.addEventListener('pointercancel',lever); boite.addEventListener('contextmenu',e=>e.preventDefault());
/* le plein écran, et l'écran bloqué couché : sans ça la barre d'adresse mange le haut de l'image. Le navigateur ne l'accorde qu'au moment où le doigt se lève.
   Les iPhone ne le permettent pas aux pages web ; là, le jeu reste comme il est. */
let auLever=false;
function pleinEcran(){ const d=document,R=d.documentElement,o=screen.orientation; if(!d.fullscreenEnabled||d.fullscreenElement||!R.requestFullscreen||!o||!o.lock) return;
  try{ R.requestFullscreen({navigationUI:'hide'}).then(()=>o.lock('landscape')).catch(()=>{}); }catch(x){} }
addEventListener('pointerup',e=>{ if(auLever&&e.pointerType==='touch'){ auLever=false; pleinEcran(); } });
document.addEventListener('fullscreenchange',()=>{ for(const t of [120,500,1200]) setTimeout(()=>{ if(!$('demande').hidden) return; const w=boite.style.width,h=boite.style.height,q=tourne; cadre(); if(w!==boite.style.width||h!==boite.style.height||q!==tourne){ taille(); placer(); poseLogo(); } },t); });      // la taille annoncée pendant la bascule n'est pas toujours la bonne
function partir(c){ if(S.choisir(c)){ c=S.cote; dire(''); accueilTxt(false); bruit(300,1400,1.1,.35); embarque(c); } }      // c : 0 vers la droite de l'écran, 1 vers la gauche
function va(m,i){ if(bal) return; versMenu=m; if(i!==undefined&&i!==spot) prochain=i; bal={t:0}; bruit(700,2600,.5,.35); $('chez').classList.add('part'); }
const choisit=i=>va(false,i), versLesVagues=()=>{ if(S.phase==='attente'||S.phase==='fin') va(true); };
/* les cartes : l'image vient du jeu lui-même. La dernière vague surfée est cerclée d'or */
const SENS={'1':'gauche','-1':'droite','0':'gauche ou droite'};
const FILMS=CARTES.f.map(u=>{ const i=new Image(); i.onload=()=>{ imageVue=-1; }; i.src=u; return i; }), calme=matchMedia('(prefers-reduced-motion:reduce)'); let imageVue=-1, toiles=[];
function cartes(){ const N=mesNotes(), t=total(), m=tab&&tab.me; const dit=j=>esc(SPOTS[j].nom)+', '+SENS[SIM.SPOTS[j].dir]+(N[j].length?', '+fr(somme(N[j]))+' points':''), pied=j=>'<span>'+(N[j].length&&!SIM.SPOTS[j].dir?'au choix':SENS[SIM.SPOTS[j].dir])+'</span>'+(N[j].length?'<i>'+fr(somme(N[j]))+'</i>':'<svg viewBox="0 0 7 9" shape-rendering="crispEdges"><path fill="#1c0f4a" d="M0 0h3v1h1v1h1v1h1v1h1v2H6v1H5v1H4v1H0z"/><path fill="#fff" d="M1 1h1v1h1v1h1v1h1v1H4v1H3v1H2v1H1z"/></svg>');
  if(toiles.length) document.querySelectorAll('.vg').forEach((b,j)=>{ b.setAttribute('aria-label',dit(j)); b.lastElementChild.innerHTML=pied(j); });      // les cartes restent en place quand les scores arrivent : on ne rate pas un doigt déjà posé
  else { $('cartes').innerHTML=SPOTS.map((q,j)=>'<button type="button" class="vg" data-i="'+j+'" style="--c:'+CARTES.c[j]+'" aria-label="'+dit(j)+'"><span class="k1"><span class="k2"><span class="k3"><canvas width="112" height="132"></canvas></span></span></span><img class="nom" src="'+CARTES.noms[j][2]+'" alt="" draggable="false" style="width:'+CARTES.noms[j][0]/1.12+'%"><small aria-hidden="true">'+pied(j)+'</small></button>').join(''); toiles=[...document.querySelectorAll('.vg canvas')].map(c=>c.getContext('2d')); imageVue=-1; }
  $('voirtop').innerHTML='Classement'+(t?' <b>'+(m?rang(m.rank)+' · ':'')+fr(t)+'</b>':''); }
function animeCartes(){ const q=calme.matches?0:T/.12|0; if(!menu||q===imageVue) return; imageVue=q; toiles.forEach((c,j)=>{ const f=FILMS[j]; if(f.naturalWidth) c.drawImage(f,0,(q+j*3)%CARTES.n[j]*132,112,132,0,0,112,132); }); }
$('cartes').onclick=e=>{ const b=e.target.closest('.vg'); if(b){ if(e.pointerType==='touch') pleinEcran(); choisit(+b.dataset.i); } };
$('vagues').onclick=()=>{ versLesVagues(); if(document.fullscreenElement) document.exitFullscreen().catch(()=>{}); };
/* le logo : des pixels entiers à l'écran. Le crabe se cabre et claque des pinces, un éclat passe sur les lettres */
const lc=$('logo'), lx=lc.getContext('2d'), LI=['fond','lettres'].map(n=>{ const i=new Image(); i.onload=()=>{ logoVu=-1; }; i.src=LOGO[n]; return i; }), LCr=new Image(), lm=document.createElement('canvas'), lmx=lm.getContext('2d'); let logoVu=-1; LCr.onload=()=>{ logoVu=-1; }; LCr.src=LOGO.crabe[4]; lm.width=LOGO.l; lm.height=LOGO.h;
function poseLogo(){ const w=innerWidth,h=innerHeight,d=window.devicePixelRatio||1; const z=Math.max(1,Math.floor((w<h?Math.min((w-20)/LOGO.l,h*.315/LOGO.h):Math.min(h*.52/LOGO.h,w*.40/LOGO.l))*d))/d; lc.width=LOGO.l; lc.height=LOGO.h; lc.style.width=LOGO.l*z+'px'; lc.style.height=LOGO.h*z+'px'; logoVu=-1; }
function animeLogo(){ if(!menu||!LI.every(i=>i.naturalWidth)||!LCr.naturalWidth) return; const [x,y,w,h]=LOGO.crabe, c=T%5.2, serre=c>1&&c<1.12||c>1.24&&c<1.36, cabre=Math.sin(T*1.7)>.25, e=T%5.2-3, ec=e>0&&e<.75?Math.round((e/.75)*(LOGO.l+LOGO.h*.5+30)/3)*3:0, f=(serre?1:0)+(cabre?2:0)+ec*8; if(f===logoVu) return; logoVu=f;
  lx.clearRect(0,0,LOGO.l,LOGO.h); lx.drawImage(LI[0],0,0);
  if(ec){ lmx.globalCompositeOperation='copy'; lmx.drawImage(LI[1],0,0); lmx.globalCompositeOperation='source-in'; lmx.fillStyle='#fff'; lmx.beginPath(); for(const [a,l] of [[0,13],[18,4]]) for(let j=0;j<LOGO.h;j+=2) lmx.rect(ec-a-l-(j>>1),j,l,2); lmx.fill(); lx.drawImage(lm,0,0); }
  lx.drawImage(LCr,0,h*(f&3),w,h,x,y,w,h); }
function relancer(){ if(caisse&&caisse.S===S&&!caisse.fini){ if(caisse.t>.6) ferme_(); return; } if(T-finT>1&&!bal&&$('demande').hidden){ bal={t:0}; bruit(700,2600,.5,.35); } }

/* ---------- le classement ----------
   Le téléphone n'envoie jamais de score. Le serveur donne la vague au moment où on part, annonce les mouettes au fur et à mesure, reçoit les gestes à chaque jalon,
   et refait toute la partie de son côté pour compter les points. Sans réseau, on joue pour le plaisir. */
const SERVEUR=window.CV_SERVEUR||'https://nhsroymqvwrjflagzznz.supabase.co/functions/v1/cv', ENLIGNE=/(^|\.)fdp\.bzh$/.test(location.hostname)||!!window.CV_SERVEUR, GROUPE='test';
const range={lis(k){ try{ return JSON.parse(localStorage.getItem(k)); }catch(e){ return null; } },mets(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }};
const propre=v=>String(v||'').toUpperCase().replace(/[^A-Z0-9ÀÂÄÉÈÊËÎÏÔÖÙÛÜÇ _.\-']/g,'').replace(/\s+/g,' ').trim().slice(0,12).trim(), esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let maCle=range.lis('gv_cle')||''; if(ENLIGNE&&!/^[a-f0-9]{32}$/.test(maCle)){ maCle=[...crypto.getRandomValues(new Uint8Array(16))].map(q=>q.toString(16).padStart(2,'0')).join(''); range.mets('gv_cle',maCle); }
let nom=propre(range.lis('cv_nom')||range.lis('gv_name')), tab=null, tabs={}, vue_=-1, finTxt=null, bientot=false;
function api(corps,attente){ const c=new AbortController(), to=setTimeout(()=>c.abort(),attente||4000); return fetch(SERVEUR,{method:'POST',headers:{'content-type':'text/plain;charset=UTF-8'},body:JSON.stringify({grp:GROUPE,cle:maCle,...corps}),signal:c.signal}).then(r=>r.json()).catch(()=>null).finally(()=>clearTimeout(to)); }
const dort=ms=>new Promise(r=>setTimeout(r,ms));
function insiste(corps){ return new Promise(fini=>{ let n=0,encours=0,fait=false; const rend=r=>{ if(!fait){ fait=true; fini(r); } };      // une demande lente n'est pas coupée : on en lance une autre à côté, la première réponse gagne
  const va=()=>{ if(fait||n>=8) return; n++; encours++; api(corps,9000).then(r=>{ encours--; if(r&&r.e!=='encore'&&r.e!=='serveur') rend(r); else if(n<8) setTimeout(va,300+n*n*90); else if(!encours) rend(null); }); }; va(); setTimeout(va,2500); setTimeout(va,5500); }); }
function embarque(cote,chauffe){                                                // on a touché un côté : la vraie vague arrive du serveur, ou d'ici s'il ne répond pas
  const pose=m=>{ const P=SIM.partie(spot,cote); m=m||SIM.volee(Math.random,P.ride.v.sp); m.forEach((x,i)=>P.mouette(i,x)); S.prend(P.ride.v); attendue=P; return P; }, seul=()=>pose();
  if(FILM){ const P=SIM.partie(spot,cote); S.prend(P.ride.v); attendue=P; FILM.k=0; return; }
  if(!ENLIGNE||chauffe){ seul(); return; }
  const ici=S; api({action:'depart',cote,spot},5000).then(r=>{ if(S!==ici||S.phase!=='plonge') return; if(r&&r.ok) ENL={S:pose(r.m),id:r.id,k:0,deb:0,file:Promise.resolve(),libre:'',doigt:true,fini:false,mains:[],brut:[]}; else { ENL={S:seul(),libre:r&&r.erreur==='bientot'?'bientot':'reseau',k:99,fini:false,file:Promise.resolve()}; } });
}
function jalon(){                                                             // les gestes passés partent, ils ne changeront plus ; les mouettes suivantes arrivent
  const l=ENL, k=l.k++, g=l.S.trace.slice(l.deb); l.deb=l.S.trace.length;
  l.file=l.file.then(()=>l.libre?null:insiste({action:'jalon',id:l.id,k,g})).then(r=>{ if(l.libre) return; if(!r||!r.ok){ l.libre=r&&(r.e==='temps'||r.e==='finie')?'retard':'reseau'; return; } r.m.forEach((m,i)=>{ const u=(l.S.ride.t-m[0]/1000)*m[2]/1000; if(u<-45/ZO||u<0&&xDe(l.S.ride.D-u)>W+14) l.S.mouette(r.de+i,m); }); }); }
function arrivee(){
  const l=ENL; l.fini=true; if(l.libre) return; const tic=l.S.tic, g=l.S.trace.slice(l.deb);
  l.file=l.file.then(()=>l.libre?null:insiste({action:'arrivee',id:l.id,tic,g,doigt:l.doigt,mains:l.mains.slice(0,250).map(a=>a.slice(0,4)),name:nom})).then(r=>{ if(!l.libre){ if(!r) l.libre='reseau'; else if(r.e) l.libre=r.e==='temps'||r.e==='finie'?'retard':'refus'; else { l.r=r; recu(r); setTimeout(()=>api({action:'gestes',id:l.id,brut:l.brut.slice(0,22000)},15000),500); } } verdict(); if(l.r&&!l.r.nom&&l.r.statut!=='libre'&&l.r.score>0) setTimeout(function f(){ if(ENL!==l||S!==l.S||bal) return; if($('classement').hidden&&caisse&&caisse.fini&&T-caisse.gros>1.6) demande(l); else setTimeout(f,300); },900); }); }
function recu(r){ if(r.nom&&r.nom!==nom){ nom=r.nom; range.mets('cv_nom',nom); } if(r.top){ const q=r.spot===undefined?-1:r.spot; tabs[q]=r; if(q<0){ tab=r; if(S&&menu&&S.phase==='attente'&&!bal) cartes(); } if(S&&S.phase==='attente') podium(); if(!$('classement').hidden) liste(); } }
const rang=n=>n===1?'1er':n+'e';
function verdict(){                                                            // deux lignes au pied de l'écran : où on en est au classement, et comment ça s'est passé
  const f=finTxt; if(!f||f.S!==S||S.phase!=='fin'||!caisse||!caisse.fini) return; const l=ENL&&ENL.S===S?ENL:null, r=l&&l.r, me=r&&r.me; let h='';
  if(FILM){ dire({html:'<b>'+esc(FILM.name)+'</b> : '+fr(FILM.score)+(S.total===FILM.score?', le compte est bon':', le compte est faux : '+fr(S.total))},40); return; }
  const N=l&&r&&r.mes?r.mes.slice(0,SPOTS.length):notes, ici=somme(N[S.spot]), bilan=q=>(q?'nouveau record sur <b>'+esc(SPOTS[S.spot].nom)+'</b> !':'ton record sur '+esc(SPOTS[S.spot].nom)+' : <b>'+fr(ici)+'</b>')+'<br>', tout='championnat du monde : <b>'+fr(somme(N.map(somme)))+'</b>';
  const seul=()=>bilan(f.neuf)+tout;
  if(l&&!l.fini) h=''; else if(!l) h=seul();
  else if(l.libre) h=l.libre==='bientot'?seul():{reseau:'pas de réseau : cette vague ne compte pas au classement',retard:'la partie a été interrompue : elle ne compte pas au classement',refus:'cette vague ne compte pas au classement'}[l.libre];
  else if(!r) h='le serveur recompte tes points…';
  else if(r.statut==='libre') h='le classement se joue au doigt';
  else if(!r.nom) h=r.score>0?'':'pas de point cette fois : essaie F, D et P sur la vague'; else h=bilan(r.mieux)+tout+(me?', '+rang(me.rank):'')+(me&&me.rank>1&&r.next?'<br>devant toi : '+esc(r.next.name)+', <b>+'+fr(Math.max(1,r.next.score-me.score))+'</b>':'');
  dire({html:h||' '},40); $('btop').hidden=!ENLIGNE; $('vagues').hidden=false; }
const COURONNE='<svg viewBox="0 0 11 9" shape-rendering="crispEdges" aria-hidden="true"><path fill="#26146e" d="M0 1h2v1h1v1h1V1h1V0h1v1h1v2h1V2h1V1h2v7h-1v1H1V8H0z"/><path fill="#ffd05a" d="M1 2h1v2h1v1h1V3h1V1h1v2h1v2h1V4h1V2h1v5H1z"/><path fill="#ff3e8c" d="M5 5h1v1H5z"/><path fill="#ffb03a" d="M1 7h9v1H1z"/></svg>';
const rangee=(x,i)=>'<span class="rk">'+(i?i+1:COURONNE)+'</span><span class="nm">'+esc(x.name)+'</span><span class="tm">'+fr(x.score)+'</span>';
function podium(){ const d=tabs[menu?-1:spot], t=d&&d.top||[]; $('podium').innerHTML=t.length?t.slice(0,3).map((x,i)=>'<span class="li">'+rangee(x,i)+'</span>').join(''):'<span class="li">Classement</span>'; }
function liste(){ const d=tabs[vue_], ol=$('liste'); $('onglets').innerHTML=[{nom:'Championnat du monde'},...SPOTS].map((q,i)=>'<button type="button" class="ong'+(i-1===vue_?' on':'')+'" data-i="'+(i-1)+'"'+(i-1===vue_?' aria-current="true"':'')+'>'+esc(q.nom)+'</button>').join('');
  if(!d){ ol.innerHTML='<li class="vide">'+(bientot?'Le classement ouvre bientôt':'Chargement…')+'</li>'; $('faits').innerHTML=''; return; }
  ol.innerHTML=d.top.length?d.top.map((x,i)=>'<li class="'+(x.name===nom?'me':'')+'">'+rangee(x,i)+'</li>').join('')+(d.me&&d.me.rank>d.top.length?'<li class="me">'+rangee(d.me,d.me.rank-1)+'</li>':''):'<li class="vide">Personne encore. À toi !</li>';
  $('faits').innerHTML=(vue_<0?'la meilleure vague de chacun sur les quatre spots, additionnées':'la meilleure vague de chacun')+(d.plays?' · <b>'+fr(d.plays)+'</b> '+(d.plays>1?'vagues surfées':'vague surfée'):''); }
const charge=()=>ENLIGNE&&api({action:'board',name:nom,spot:$('classement').hidden?-1:vue_},8000).then(r=>{ if(r&&r.ok) recu(r); else if(r&&r.erreur==='bientot'){ bientot=true; if(!$('classement').hidden) liste(); } });
function accueilTxt(oui){ const m=oui&&menu; boite.classList.toggle('chez',m); $('chez').hidden=!m; $('chez').classList.remove('part'); $('titre').style.opacity=oui&&!m?1:0; $('titre').textContent=SPOTS[spot].nom; $('chez').dataset.ui=m?'menu':'play'; $('vagues').hidden=!oui||m; $('btop').hidden=true; $('podium').hidden=!ENLIGNE||!oui||m; if(m){ cartes(); poseLogo(); } if(oui&&ENLIGNE){ podium(); if(!tabs[m?-1:spot]||jeuNo>2) chargeSpot(m?-1:spot); } }
const chargeSpot=i=>api({action:'board',name:nom,spot:i},8000).then(r=>{ if(r&&r.ok) recu(r); });
function onglet(i){ vue_=i; liste(); $('liste').scrollTop=0; charge(); }
$('onglets').onclick=e=>{ const b=e.target.closest('.ong'); if(b) onglet(+b.dataset.i); };
function ouvre(){ $('chez').hidden=true; vue_=S.phase==='fin'?S.spot:menu?-1:spot; liste(); $('classement').hidden=false; $('liste').scrollTop=0; charge(); }
$('podium').onclick=$('btop').onclick=$('voirtop').onclick=ouvre; $('sonm').onclick=()=>$('son').click(); $('retour').onclick=()=>{ $('classement').hidden=true; if(menu&&S.phase==='attente') $('chez').hidden=false; };
{ const ol=$('liste'); let y0=null,s0=0,v=0,yv=0; ol.addEventListener('pointerdown',e=>{ y0=yv=pt(e).y; s0=ol.scrollTop; v=0; try{ ol.setPointerCapture(e.pointerId); }catch(x){} });      // l'écran peut être couché : on fait défiler nous-mêmes
  ol.addEventListener('pointermove',e=>{ if(y0===null) return; const y=pt(e).y; v=.7*v+.3*(yv-y); yv=y; ol.scrollTop=s0+y0-y; }); const lache=()=>{ if(y0===null) return; y0=null; const glisse=()=>{ if(y0!==null||Math.abs(v)<.3) return; ol.scrollTop+=v; v*=.94; requestAnimationFrame(glisse); }; glisse(); }; ol.addEventListener('pointerup',lache); ol.addEventListener('pointercancel',lache); }
/* le pseudo : demandé une fois, après la première vague. La page se remet droite pour taper */
let pour=null;
function demande(l){ pour=l||null; $('demande').hidden=false; $('dh').textContent=l?fr(l.r.score)+' points ! Ton pseudo ?':'Ton pseudo'; $('champ').value=l?'':nom; $('derr').textContent=''; setTimeout(()=>$('champ').focus(),60); }
function ferme(){ $('demande').hidden=true; $('champ').blur(); pour=null; setTimeout(()=>{ cadre(); taille(); placer(); },250); }
$('demande').addEventListener('submit',e=>{ e.preventDefault(); const n=propre($('champ').value), c=$('champ'); if(!n||n==='ANONYME'){ c.classList.add('err'); setTimeout(()=>c.classList.remove('err'),400); return; }
  if(!pour){ nom=n; range.mets('cv_nom',n); tab=null; tabs={}; podium(); ferme(); charge(); if(menu) cartes(); return; } const l=pour; $('dok').disabled=true; insiste({action:'signer',id:l.id,name:n}).then(r=>{ $('dok').disabled=false; if(!r||!r.ok){ $('derr').textContent=r?r.e==='pseudo'?'trop de pseudos sur ce téléphone, reprends un des tiens':'cette vague ne peut plus entrer au classement':'pas de réseau, réessaie'; return; } nom=''; l.r=r; recu(r); ferme(); verdict(); }); });
$('dnon').onclick=ferme;
/* le pseudo se change dans le menu du site, comme pour les autres jeux */
document.addEventListener('fdp:pseudo',e=>{ const n=propre(e.detail); if(!n||n===nom) return; nom=n; range.mets('cv_nom',n); tab=null; tabs={}; charge(); if(menu) cartes(); });
$('inv').onclick=()=>{ droitier=!droitier; try{ localStorage.setItem('crabe-vitesse-pouces',droitier?'0':'1'); }catch(e){} placer(); };
/* au clavier : les flèches, puis F, D et P ; sur l'accueil, une flèche choisit le côté */
addEventListener('keydown',e=>{ const k=e.key; if(e.target.closest&&e.target.closest('input,#classement')||!$('demande').hidden||!$('classement').hidden) return; if(ENL&&S.phase==='vague') ENL.doigt=false; if(k.startsWith('Arrow')){ e.preventDefault(); if(e.repeat) return; if(S.phase==='attente'){ const d=k==='ArrowRight'?1:k==='ArrowLeft'?-1:0; if(menu){ const l=[...document.querySelectorAll('.vg')], i=l.indexOf(document.activeElement); if(d) l[i<0?spot:(i+d+l.length)%l.length].focus(); } else if(d) partir(d<0?1:0); return; } touches.add(k); manche(); } else if(!e.repeat&&!e.ctrlKey&&!e.metaKey&&'fdp'.includes(k.toLowerCase())&&k.length===1&&S.phase==='vague'&&!FILM) S.bouton('fdp'.indexOf(k.toLowerCase())); else if((k===' '||k==='Enter')&&S.phase==='fin'&&e.target===document.body) relancer(); });
addEventListener('keydown',e=>{ if(e.key==='Escape'&&$('classement').hidden&&$('demande').hidden&&!menu) versLesVagues(); });
addEventListener('keyup',e=>{ if(touches.delete(e.key)) manche(); }); addEventListener('blur',()=>{ touches.clear(); lacheTout(); });

/* ---------- le son : la rumeur de la mer, étouffée dans le tube ---------- */
let A=null,gain,filtre; const muet=()=>!!range.lis('gv_muet'), ditSon=()=>{ const t=muet()?'mettre le son':'couper le son'; $('son').textContent=t; $('sonm').textContent=t; };
function allume(){ if(!A){ try{ A=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ return; } const n=A.createBuffer(1,A.sampleRate*4,A.sampleRate),d=n.getChannelData(0); let b=0; for(let i=0;i<d.length;i++){ b=.97*b+.03*(Math.random()*2-1); d[i]=b*5; }
    const s=A.createBufferSource(); s.buffer=n; s.loop=true; filtre=A.createBiquadFilter(); filtre.type='lowpass'; filtre.frequency.value=900; gain=A.createGain(); gain.gain.value=0; s.connect(filtre).connect(gain).connect(A.destination); s.start(); }
  A.actif=true; if(A.state!=='running') A.resume().catch(()=>{}); }
$('son').onclick=()=>{ const m=!muet(); range.mets('gv_muet',m); if(m){ if(A) A.actif=false; } else allume(); ditSon(); }; ditSon();
for(const n of ['pointerup','keydown']) addEventListener(n,()=>{ if(!FILM&&!muet()&&(!A||!A.actif||A.state!=='running')) allume(); },true);
document.addEventListener('visibilitychange',()=>{ if(A) (document.hidden?A.suspend():A.resume()).catch(()=>{}); });
/* les sons du compteur : chaque gain monte d'une marche, les pièces tombent, puis l'accord */
const GAMME=[0,2,4,7,9,12,14,16,19,21,24], hz=i=>523.25*Math.pow(2,GAMME[Math.max(0,Math.min(GAMME.length-1,i))]/12);
function bip(f,d,l,v,type='triangle'){ const t=A.currentTime+d,o=A.createOscillator(),g=A.createGain(); o.type=type; o.frequency.value=f; g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(v*1.35,t+.004); g.gain.exponentialRampToValueAtTime(.0001,t+l); o.connect(g).connect(A.destination); o.start(t); o.stop(t+l+.02); }
function tinte(i,v=1){ if(!A||!A.actif) return; const f=hz(i); bip(f,0,.13,.17*v); bip(f*1.5,.055,.34,.15*v); bip(f*3,.055,.20,.030*v,'square'); }
function pieces(n,d){ if(!A||!A.actif) return; for(let j=0;j<n;j++) bip(2300+Math.random()*1500,j*d/n,.035,.022,'square'); }
function jackpot(k){ if(!A||!A.actif) return; const n=k<3?3:k<7?6:10, p=.062; for(let j=0;j<n;j++){ const f=hz(j+(k<7?1:0)); bip(f,j*p,.16,.13); bip(f*2,j*p,.10,.035,'square'); } const t=n*p, f=hz(k<3?3:5); for(const [m,v] of [[.5,.10],[1,.12],[1.25,.09],[1.5,.09],[2,.06]]) bip(f*m,t,k<7?.7:1.2,v); pieces(k<7?5+k:26,k<7?.35:1.1); }
function sonne(){ if(!A) return; const t=A.currentTime,R=S.ride; let g=.09+.04*Math.sin(T*.45),f=700; if(S.phase==='vague'){ g=.30+.009*R.vp; f=allure<.9?420:R.cache?170:S.dansTube?lerp(620,260,R.f):1900; } else if(S.phase==='fin'){ g=.22; f=1100; } gain.gain.setTargetAtTime(A.actif?g:0,t,.12); filtre.frequency.setTargetAtTime(f,t,.10); }
function bruit(f0,f1,d,v){ if(!A||!A.actif) return; const n=A.createBuffer(1,A.sampleRate*d,A.sampleRate),b=n.getChannelData(0); for(let i=0;i<b.length;i++) b[i]=(Math.random()*2-1)*Math.pow(1-i/b.length,1.6); const s=A.createBufferSource(),q=A.createBiquadFilter(),g=A.createGain(); s.buffer=n; q.type='bandpass'; q.Q.value=.7; q.frequency.setValueAtTime(f0,A.currentTime); q.frequency.exponentialRampToValueAtTime(f1,A.currentTime+d); g.gain.value=v; s.connect(q).connect(g).connect(A.destination); s.start(); }
function aaark(v=1,h=1){ if(!A||!A.actif) return; for(const [f,d,l] of [[820,0,.10],[600,.07,.14]]){ const t=A.currentTime+d,o=A.createOscillator(),g=A.createGain(); o.type='sawtooth'; o.frequency.setValueAtTime(f*h,t); o.frequency.exponentialRampToValueAtTime(f*h*.6,t+l); g.gain.setValueAtTime(.09*v,t); g.gain.exponentialRampToValueAtTime(.0001,t+l); o.connect(g).connect(A.destination); o.start(t); o.stop(t+l+.02); } }
function note(f){ if(!A||!A.actif) return; const t=A.currentTime,o=A.createOscillator(),g=A.createGain(); o.type='square'; o.frequency.setValueAtTime(f,t); o.frequency.exponentialRampToValueAtTime(f*.55,t+.12); g.gain.setValueAtTime(.07,t); g.gain.exponentialRampToValueAtTime(.0001,t+.13); o.connect(g).connect(A.destination); o.start(t); o.stop(t+.14); }


/* ---------- boucle : la partie avance toujours au même pas, l'image à 60 par seconde ou 30 si le téléphone peine ---------- */
let avant=0,acc=0,dessin=0,cout=6,retard=0,allure=1;
function avance(){                                                           // un pas de jeu : le pouce d'abord, une seule fois par pas, puis la mer
  if(FILM){ vise=null; if(S.phase==='vague') FILM.k=SIM.geste(S,FILM.trace,FILM.k,FILM.mouettes); }
  if(vise&&S.phase==='vague'){ S.manche(vise[0],vise[1],vise[2]); vise=null; }
  if(S.phase==='plonge'&&!attendue&&S.tEntree-S.t<1) S.tEntree+=DT;            // la vague du serveur se fait attendre : il rame encore un peu
  S.pas(); if(S.phase==='pret'){ S=attendue; attendue=null; vise=null; }
  if(ENL&&ENL.S===S){ if(!ENL.fini&&ENL.k<SIM.JALONS.length&&S.tic===SIM.JALONS[ENL.k]) jalon(); if(S.phase==='fin'&&!ENL.fini) arrivee(); } }
function image(ms){ let dt=Math.min(S.phase==='vague'||S.phase==='plonge'?.25:.05,(ms-avant)/1000||0); allure+=(SIM.lenteur(S)-allure)*Math.min(1,dt*22); if(allure>.97) allure=1; dt*=allure;      // au sommet d'un gros air, tout passe au ralenti
  avant=ms; T+=dt; acc+=dt; while(acc>=DT){ acc-=DT; avance(); }
  if(motFin&&T>motFin){ mot.style.opacity=0; motFin=0; } retard+=dt;
  if(W&&ms-dessin>(cout>12?30:14)){ const a=performance.now(); lire(); dessiner(retard); cout+=(performance.now()-a-cout)*.05; dessin=ms; retard=0; }
  sonne(); requestAnimationFrame(image); }
addEventListener('resize',cadre); addEventListener('resize',()=>poseLogo()); cadre(); taille();
new ResizeObserver(()=>{ taille(); placer(); poseLogo(); }).observe(boite); placer(); let pret=false;
{ const chauffe=()=>{ S=SIM.creer(20261,2); for(let i=0;i<5;i++){ for(let j=0;j<90;j++) S.pas(); accueil(1/60); peindre(); } S.choisir(0); embarque(0,true); let i=0; while(S.phase!=='vague'&&i++<900){ avance(); if(i%30===0&&S.phase==='plonge'){ accueil(1/60); peindre(); } } for(i=0;i<8&&S.phase==='vague';i++){ for(let j=0;j<40;j++) S.pas(); vagueScene(1/60); peindre(); } }; chauffe(); }      // le moteur chauffe avant la première image
nouvelle(); pret=true; if(location.hash==='#revoir') try{ FILM=JSON.parse(sessionStorage.getItem('cv_revoir')); }catch(e){} if(FILM&&SPOTS[FILM.spot]){ prochain=FILM.spot; versMenu=false; nouvelle(); } if(FILM) setTimeout(()=>partir(FILM.cote),900); else charge(); requestAnimationFrame(image);
const L_=i=>{ const y=(i/W)|0; put(i,.30-.10*Math.sin(y*.05)+.03*Math.sin((i%W)*.4+y*.2),MER); };
window.__jeu={choisit,get caisse(){return caisse},get A(){return A},versLesVagues,get menu(){return menu},SPOTS,lumiere,get spot(){return spot},get AM(){return AM},eclair,planchePoses(L,k){ poser(); COL.length&&0; for(let i=0;i<W*H;i++){ L_(i); } for(const [x,y,o] of L) crabe(x,y,k,o); peindre(); vx.drawImage(toile,0,0); },POSES,get S(){return S},get COL(){return COL},nouvelle,partir,get pret(){return pret},get MJ(){return MJ},get base(){return {bx:MJ.bx,by:MJ.by,b:BT.map(b=>[b.cx,b.cy])}},get E(){return E},get ENL(){return ENL},get attendue(){return attendue},pasA(dt){T+=dt;acc+=dt;while(acc>=DT){acc-=DT;avance();}lire();dessiner(dt);}};
}
