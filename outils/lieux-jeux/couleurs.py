# python3 outils/lieux-jeux/couleurs.py (après rendu.js) : couleurs des plaquettes « Le lieu du jeu » : une teinte par lieu, jour et nuit (OKLCH -> hex), contrastes garantis
import json,math,os
def hexa(L,C,h):
    def lin(L,C):
        a=C*math.cos(math.radians(h));b=C*math.sin(math.radians(h))
        l=(L+.3963377774*a+.2158037573*b)**3;m=(L-.1055613458*a-.0638541728*b)**3;s=(L-.0894841775*a-1.2914855480*b)**3
        return (4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.7076147010*s)
    while True:
        r=lin(L,C)
        if all(-.002<=x<=1.002 for x in r) or C<.002: break
        C*=.94
    g=lambda x:max(0,min(1,12.92*x if x<=.0031308 else 1.055*x**(1/2.4)-.055))
    return '#'+''.join('%02x'%round(g(x)*255) for x in r)
def Y(c):
    v=[int(c[i:i+2],16)/255 for i in (1,3,5)];v=[x/12.92 if x<=.03928 else ((x+.055)/1.055)**2.4 for x in v];return .2126*v[0]+.7152*v[1]+.0722*v[2]
def K(a,b):
    a,b=Y(a),Y(b);return (max(a,b)+.05)/(min(a,b)+.05)
def lisible(h,C,fonds,min_,L0,pas):
    L=L0
    while True:
        c=hexa(L,C,h)
        if all(K(c,f)>=min_ for f in fonds): return c
        L+=pas
        assert .05<L<.995,(h,C,fonds,min_)
# teinte, chroma, puits foncé le jour (jeux où les pièces sont vives sur le puits)
J=dict(sudoku=(195,.038,0),tournade=(205,.038,1),flow=(318,.05,1),nono=(285,.048,0),mots=(303,.045,0),ana=(160,.04,0),caches=(188,.04,0),croises=(248,.045,0),wordle=(312,.04,0),
 g2048=(262,.045,0),memo=(255,.04,0),maze=(118,.045,0),blocs=(266,.05,1),tetris=(225,.045,1),brick=(230,.045,1),phrase=(345,.042,0),chess=(155,.04,0),draughts=(62,.05,0),solitaire=(268,.045,0),scrabble=(74,.05,0))
def tons(h,C,f):
    p1,p2=hexa(.845,C,h),hexa(.785,C*1.1,h); w=hexa(.445 if f else .655,C*1.35,h)
    d={'ri':lisible(h,.05,[p2],9,.30,-.005),'ri2':lisible(h,.06,[p2,w if not f else p2],4.6 if not f else 5.4,.44,-.005) if not f else lisible(h,.06,[p2],5.4,.44,-.005),
     'rp':f'linear-gradient({p1}, {p2})','rh':hexa(.905,C*.8,h),'rb':hexa(.575,C*1.5,h),'rpu':w,'rv':hexa(.505 if f else .725,C*1.3,h),'rc':hexa(.895,C*.7,h),'rjv':hexa(.68,C*1.1,h),
     'enc':hexa(.27,.05,h),'enc2':lisible(h,.06,[hexa(.9,C*.6,h)],5,.45,-.005),'l1':hexa(.985,C*.2,h),'l2':hexa(.935,C*.5,h),'l3':hexa(.72,C*1.1,h),'l4':hexa(.62,C*1.4,h),
     'cv':hexa(.86,C*.7,h),'cvb':hexa(.58,C*1.3,h),'br':lisible(66,.09,[p2],5.2,.46,-.005),'gr':'rgba(255, 255, 255, 0.2)' if f else hexa(.52,C*1.3,h)+'80','ple':lisible(h,.13,[p1],6,.45,-.005),'rbad':lisible(18,.15,[p2,hexa(.895,C*.7,h)],4.6,.48,-.005),'rj':lisible(h,.12,[p2],3.4,.55,-.005),'gva':hexa(.775,C*1.15,h),'gvb':hexa(.735,C*1.2,h),'tne':hexa(.84,C*.7,h),'vo':hexa(.23,C*1.1,h)+'e0'}
    q1,q2=hexa(.335,C*1.15,h),hexa(.295,C*1.1,h); wn=hexa(.205,C*.9,h)
    n={'ri':'#ffffff','ri2':lisible(h,.035,[q1,hexa(.36,C*1.2,h)],6.5,.82,.005),'rp':f'linear-gradient({q1}, {q2})','rh':hexa(.45,C*1.2,h),'rb':hexa(.18,C*.8,h),'rpu':wn,'rv':hexa(.345,C*1.2,h),'rc':hexa(.245,C,h),'rjv':wn,
     'enc':d['enc'],'enc2':d['enc2'],'l1':hexa(.94,C*.35,h),'l2':hexa(.875,C*.6,h),'l3':hexa(.68,C*1.1,h),'l4':hexa(.5,C*1.3,h),
     'cv':hexa(.36,C*1.2,h),'cvb':hexa(.56,C*1.3,h),'br':'#f0cf93','gr':hexa(.7,C,h)+'4d','ple':hexa(.9,C*.6,h),'rbad':'#ffb4a8','rj':hexa(.82,.09,h),'gva':hexa(.475,C*1.25,h),'gvb':hexa(.52,C*1.25,h),'tne':hexa(.76,C*.8,h),'vo':hexa(.16,C*.8,h)+'e0'}
    return d,n
out=['/* GÉNÉRÉ par outils/lieux-jeux/couleurs.py : la couleur des plaquettes de chaque lieu (« Le lieu du jeu », choix de Naka du 29 déc. 2026).',
'   La plaquette prend la teinte de son décor, ni blanche ni vive ; textes : contraste vérifié sur le ton le plus défavorable.',
'   --ri texte, --ri2 petit texte, --rp plaquette, --rh son arête claire, --rb sa tranche, --rpu puits, --rv case vide, --rc petite case d’information,',
'   --enc encre sur une pièce claire, --l1 à --l4 pièce claire (haut, bas, bord, tranche), --cv case de grille vide, --cvb son bord, --br or, --gr quadrillage. */']
def bloc(sel,v): return sel+' {\n'+''.join(f'  --{k}: {x};\n' for k,x in v.items())+'}'
S='body[data-rcf="%s"]%s:not(#zz):not(#zy):not(#zx):not(#zw)'
R='body%s:not(#zz):not(#zy):not(#zx):not(#zw)'
if __name__=='__main__':
    fd=json.load(open(os.environ.get('TMP_LIEUX','/tmp/lieux')+'/fonds.json')) # couleur du haut de chaque lieu
    lieu=lambda k:{'tetris':'mer'}.get(k,k)
    for k,(h,C,f) in J.items():
        if k=='tournade': continue # seulement son lobby : sa partie garde ses couleurs
        d,n=tons(h,C,f); d['fd'],n['fd']=fd[lieu(k)]; out.append(bloc(S%(k,''),d)); out.append(bloc(S%(k,'[data-tx="n"]'),n))
        if K(d['ri2'],hexa(.785,C*1.1,h))<4.5: print('!',k)
    # lobbies de Réflexion : le bas de l'écran a le ton du sol (salons.json, écrit par rendu-salons.js), les textes ceux du lieu
    out.append('/* lobbies du salon de Réflexion : --bas fond du bas, --en et --en2 textes, --od or, --ol filet doré, --rp liste des difficultés */')
    for k,b in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'salons.json'))).items():
        for n,(j,nu) in enumerate((('j',''),('n','[data-tx="n"]'))):
            d=tons(*J[k])[n]; h,C,f=J[k]; B=b[j]
            v={'bas':B,'en':d['ri'],'en2':lisible(h,.05,[B],7,.40,-.005) if not n else lisible(h,.035,[B],8,.80,.005),'od':lisible(66,.09,[B],5.6,.46,-.005) if not n else '#f0cf93','ol':'#8a5a1c' if not n else '#e8c478','rp':d['rp']}
            out.append(bloc('body%s:not(#zz):not(#zy):not(#zx):not(#zw) .rfl.rfd[data-g="%s"]'%(nu,k),v))
    open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../shared/ui/lieux-couleurs.css'),'w').write('\n'.join(out)+'\n'); print(len(out),'blocs')
