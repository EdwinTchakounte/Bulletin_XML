/* ============================================================
   Bulletin Scolaire (Primaire) — logique JavaScript
   - index.html  : saisie + génération XML + redirection aperçu
   - preview.html: lecture du XML + transformation XSLT + PDF
   ============================================================ */

(function () {
    'use strict';

    const STORAGE_KEY = 'bulletin.xml.current';

    // Domaines du primaire (ordre d'affichage)
    const DOMAINES = [
        'Langue française',
        'Mathématiques',
        'Découverte du monde',
        'Langue vivante',
        'Éducation physique et artistique',
    ];

    // Matières du primaire (boutons rapides) avec leur domaine
    const MATIERES_PRIMAIRE = [
        { intitule: 'Français',                    coefficient: 4, domaine: 'Langue française' },
        { intitule: 'Mathématiques',               coefficient: 4, domaine: 'Mathématiques' },
        { intitule: 'Éveil / Sciences',            coefficient: 2, domaine: 'Découverte du monde' },
        { intitule: 'Histoire-Géographie',         coefficient: 2, domaine: 'Découverte du monde' },
        { intitule: 'Éducation Civique et Morale', coefficient: 1, domaine: 'Découverte du monde' },
        { intitule: 'Anglais',                     coefficient: 2, domaine: 'Langue vivante' },
        { intitule: 'EPS',                         coefficient: 1, domaine: 'Éducation physique et artistique' },
        { intitule: 'Arts Plastiques',             coefficient: 1, domaine: 'Éducation physique et artistique' },
        { intitule: 'Musique',                     coefficient: 1, domaine: 'Éducation physique et artistique' },
    ];

    // Jeu de données complet pour le bouton "Charger l'exemple"
    const SEED_EXAMPLE = {
        etudiant: {
            nom:           'NGUEMO',
            prenom:        'Aïcha',
            matricule:     'EP-2025-042',
            classe:        'CM2',
            enseignant:    'Mme DJOUMESSI Marlyse',
            etablissement: 'École Primaire Les Cerisiers',
        },
        periode: {
            trimestre: '2ème Trimestre',
            annee:     '2025-2026',
        },
        matieres: [
            { intitule: 'Français',                    note: 15,   coefficient: 4, domaine: 'Langue française' },
            { intitule: 'Mathématiques',               note: 14,   coefficient: 4, domaine: 'Mathématiques' },
            { intitule: 'Éveil / Sciences',            note: 13.5, coefficient: 2, domaine: 'Découverte du monde' },
            { intitule: 'Histoire-Géographie',         note: 12,   coefficient: 2, domaine: 'Découverte du monde' },
            { intitule: 'Éducation Civique et Morale', note: 17,   coefficient: 1, domaine: 'Découverte du monde' },
            { intitule: 'Anglais',                     note: 16,   coefficient: 2, domaine: 'Langue vivante' },
            { intitule: 'EPS',                         note: 15,   coefficient: 1, domaine: 'Éducation physique et artistique' },
            { intitule: 'Arts Plastiques',             note: 14,   coefficient: 1, domaine: 'Éducation physique et artistique' },
            { intitule: 'Musique',                     note: 13,   coefficient: 1, domaine: 'Éducation physique et artistique' },
        ],
        vie: {
            absences: '2',
            retards:  '1',
            conduite: 'Très bonne',
        },
        appreciation: "Élève sérieuse et attentive. Continue ainsi, les progrès sont visibles en mathématiques et en lecture. Bravo !",
    };

    /* ------------------------------------------------------------
       Détection de la page courante
       ------------------------------------------------------------ */
    const page = document.body.querySelector('#bulletinForm')
        ? 'insert'
        : document.body.querySelector('#bulletinRender')
            ? 'preview'
            : null;

    if (page === 'insert')  initInsertPage();
    if (page === 'preview') initPreviewPage();


    /* ============================================================
       MODE INSERT — saisie et génération du XML
       ============================================================ */
    function initInsertPage() {
        const form         = document.getElementById('bulletinForm');
        const matieresList = document.getElementById('matieresList');
        const quickAdd     = document.getElementById('quickAdd');
        const addBtn       = document.getElementById('addMatiere');
        const resetBtn     = document.getElementById('resetBtn');
        const loadExBtn    = document.getElementById('loadExampleBtn');

        // Boutons rapides pour les matières du primaire
        renderQuickAdd();

        // Une ligne vide par défaut pour guider l'utilisateur
        addMatiereRow();

        addBtn.addEventListener('click', () => addMatiereRow());

        // Bouton "Charger l'exemple" — remplit tout le formulaire
        loadExBtn.addEventListener('click', () => loadExample());

        resetBtn.addEventListener('click', () => {
            setTimeout(() => {
                matieresList.innerHTML = '';
                addMatiereRow();
                renderQuickAdd();
            }, 0);
        });

        /* -------- Remplit TOUT le formulaire avec le jeu de démo -------- */
        function loadExample() {
            const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };

            // Étudiant
            setVal('nom',           SEED_EXAMPLE.etudiant.nom);
            setVal('prenom',        SEED_EXAMPLE.etudiant.prenom);
            setVal('matricule',     SEED_EXAMPLE.etudiant.matricule);
            setVal('classe',        SEED_EXAMPLE.etudiant.classe);
            setVal('enseignant',    SEED_EXAMPLE.etudiant.enseignant);
            setVal('etablissement', SEED_EXAMPLE.etudiant.etablissement);

            // Période
            setVal('trimestre', SEED_EXAMPLE.periode.trimestre);
            setVal('annee',     SEED_EXAMPLE.periode.annee);

            // Matières : on vide et on reconstruit
            matieresList.innerHTML = '';
            SEED_EXAMPLE.matieres.forEach((m) => addMatiereRow({
                intitule:    m.intitule,
                note:        m.note,
                coefficient: m.coefficient,
                domaine:     m.domaine,
            }));

            // Vie scolaire
            setVal('absences', SEED_EXAMPLE.vie.absences);
            setVal('retards',  SEED_EXAMPLE.vie.retards);
            setVal('conduite', SEED_EXAMPLE.vie.conduite);

            // Appréciation
            setVal('appreciation', SEED_EXAMPLE.appreciation);

            // Retour en haut pour voir que tout est rempli
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            try {
                const data = collectFormData();
                const xml  = buildXML(data);
                validateAgainstDTD(xml);
                sessionStorage.setItem(STORAGE_KEY, xml);
                window.location.href = 'preview.html';
            } catch (err) {
                alert('Erreur : ' + err.message);
                console.error(err);
            }
        });

        /* -------- Boutons rapides pour les matières typées primaire -------- */
        function renderQuickAdd() {
            quickAdd.innerHTML = '';
            MATIERES_PRIMAIRE.forEach((m) => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'btn-quick';
                btn.textContent = '+ ' + m.intitule;
                btn.title = m.domaine + ' · coefficient ' + m.coefficient;
                btn.addEventListener('click', () => {
                    if (isAlreadyAdded(m.intitule)) {
                        alert(`"${m.intitule}" est déjà dans la liste.`);
                        return;
                    }
                    addMatiereRow({
                        intitule:    m.intitule,
                        coefficient: m.coefficient,
                        note:        '',
                        domaine:     m.domaine,
                    });
                });
                quickAdd.appendChild(btn);
            });
        }

        function isAlreadyAdded(intitule) {
            return [...matieresList.querySelectorAll('.m-intitule')]
                .some((i) => i.value.trim().toLowerCase() === intitule.toLowerCase());
        }

        /* -------- Ajout d'une ligne matière -------- */
        function addMatiereRow(preset = {}) {
            const options = DOMAINES.map((d) => {
                const sel = preset.domaine === d ? ' selected' : '';
                return `<option value="${escapeAttr(d)}"${sel}>${escapeText(d)}</option>`;
            }).join('');

            const row = document.createElement('div');
            row.className = 'matiere-row';
            row.innerHTML = `
                <div class="field">
                    <label>Domaine</label>
                    <select class="m-domaine" required>
                        <option value="">— Choisir —</option>
                        ${options}
                    </select>
                </div>
                <div class="field">
                    <label>Discipline</label>
                    <input type="text" class="m-intitule" placeholder="Ex. Français"
                           value="${escapeAttr(preset.intitule || '')}" required />
                </div>
                <div class="field">
                    <label>Note /20</label>
                    <input type="number" class="m-note" min="0" max="20" step="0.25"
                           placeholder="0-20" value="${escapeAttr(preset.note || '')}" required />
                </div>
                <div class="field">
                    <label>Coefficient</label>
                    <input type="number" class="m-coef" min="1" max="10" step="1"
                           placeholder="1-10" value="${escapeAttr(preset.coefficient || '')}" required />
                </div>
                <button type="button" class="btn-remove" title="Supprimer">×</button>
            `;
            row.querySelector('.btn-remove').addEventListener('click', () => {
                if (matieresList.children.length > 1) {
                    row.remove();
                } else {
                    alert('Vous devez avoir au moins une matière.');
                }
            });
            matieresList.appendChild(row);
        }

        /* -------- Récupère les données du formulaire -------- */
        function collectFormData() {
            const get = (id) => (document.getElementById(id)?.value || '').trim();

            const etudiant = {
                nom:           get('nom'),
                prenom:        get('prenom'),
                matricule:     get('matricule'),
                classe:        get('classe'),
                enseignant:    get('enseignant'),
                etablissement: get('etablissement'),
            };

            const periode = {
                trimestre: get('trimestre'),
                annee:     get('annee'),
            };

            if (!etudiant.nom || !etudiant.prenom || !etudiant.matricule) {
                throw new Error('Nom, prénom et matricule sont obligatoires.');
            }
            if (!periode.trimestre || !periode.annee) {
                throw new Error('Trimestre et année scolaire sont obligatoires.');
            }

            const rows = [...matieresList.querySelectorAll('.matiere-row')];
            if (rows.length === 0) {
                throw new Error('Ajoutez au moins une matière.');
            }

            const matieres = rows.map((r) => {
                const intitule    = r.querySelector('.m-intitule').value.trim();
                const note        = parseFloat(r.querySelector('.m-note').value);
                const coefficient = parseInt(r.querySelector('.m-coef').value, 10);
                const domaine     = r.querySelector('.m-domaine').value.trim();

                if (!intitule) throw new Error('Chaque discipline doit avoir un intitulé.');
                if (!domaine)  throw new Error(`Choisissez un domaine pour "${intitule}".`);
                if (isNaN(note) || note < 0 || note > 20) {
                    throw new Error(`Note invalide pour "${intitule}" (0 à 20).`);
                }
                if (isNaN(coefficient) || coefficient < 1) {
                    throw new Error(`Coefficient invalide pour "${intitule}".`);
                }
                return { intitule, note, coefficient, domaine };
            });

            const vie = {
                absences: get('absences'),
                retards:  get('retards'),
                conduite: get('conduite'),
            };
            const hasVie = vie.absences !== '' || vie.retards !== '' || vie.conduite !== '';

            const appreciation = get('appreciation');

            return { etudiant, periode, matieres, vie: hasVie ? vie : null, appreciation };
        }

        /* -------- Construit le document XML conforme à la DTD -------- */
        function buildXML({ etudiant, periode, matieres, vie, appreciation }) {
            const attr = etudiant.etablissement
                ? ` etablissement="${escapeAttr(etudiant.etablissement)}"`
                : '';

            const classeXML = etudiant.classe
                ? `\n        <classe>${escapeText(etudiant.classe)}</classe>`
                : '';

            const enseignantXML = etudiant.enseignant
                ? `\n        <enseignant>${escapeText(etudiant.enseignant)}</enseignant>`
                : '';

            const matieresXML = matieres.map((m) => `        <matiere domaine="${escapeAttr(m.domaine)}">
            <intitule>${escapeText(m.intitule)}</intitule>
            <note>${m.note}</note>
            <coefficient>${m.coefficient}</coefficient>
        </matiere>`).join('\n');

            let vieXML = '';
            if (vie) {
                const conduiteXML = vie.conduite
                    ? `\n        <conduite>${escapeText(vie.conduite)}</conduite>`
                    : '';
                vieXML = `
    <vie_scolaire>
        <absences>${escapeText(vie.absences || '0')}</absences>
        <retards>${escapeText(vie.retards || '0')}</retards>${conduiteXML}
    </vie_scolaire>`;
            }

            const apprXML = appreciation
                ? `\n    <appreciation>${escapeText(appreciation)}</appreciation>`
                : '';

            return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE bulletin SYSTEM "bulletin.dtd">
<?xml-stylesheet type="text/xsl" href="bulletin.xsl"?>
<bulletin${attr}>
    <etudiant>
        <nom>${escapeText(etudiant.nom)}</nom>
        <prenom>${escapeText(etudiant.prenom)}</prenom>
        <matricule>${escapeText(etudiant.matricule)}</matricule>${classeXML}${enseignantXML}
    </etudiant>
    <periode>
        <trimestre>${escapeText(periode.trimestre)}</trimestre>
        <annee>${escapeText(periode.annee)}</annee>
    </periode>
    <matieres>
${matieresXML}
    </matieres>${vieXML}${apprXML}
</bulletin>`;
        }

        /* -------- Validation structurelle (équivalent DTD côté client) -------- */
        function validateAgainstDTD(xml) {
            const doc = new DOMParser().parseFromString(xml, 'application/xml');
            const err = doc.querySelector('parsererror');
            if (err) throw new Error('XML mal formé : ' + err.textContent);

            if (!doc.querySelector('bulletin'))               throw new Error('Racine <bulletin> manquante.');
            if (!doc.querySelector('bulletin > etudiant'))    throw new Error('Bloc <etudiant> manquant.');
            if (!doc.querySelector('bulletin > periode'))     throw new Error('Bloc <periode> manquant.');
            if (!doc.querySelector('bulletin > matieres'))    throw new Error('Bloc <matieres> manquant.');
            if (doc.querySelectorAll('matieres > matiere').length === 0) {
                throw new Error('Au moins une <matiere> est requise (contrainte DTD).');
            }
            return true;
        }
    }


    /* ============================================================
       MODE PREVIEW — transformation XSLT et export PDF
       ============================================================ */
    function initPreviewPage() {
        const renderEl = document.getElementById('bulletinRender');
        const xmlEl    = document.getElementById('xmlSource');

        const xml = sessionStorage.getItem(STORAGE_KEY);

        if (!xml) {
            renderEl.innerHTML = `
                <div style="padding:40px;text-align:center;">
                    <h2>Aucun bulletin à afficher</h2>
                    <p>Veuillez d'abord saisir un bulletin.</p>
                    <a href="index.html" class="btn btn-primary">← Aller à la saisie</a>
                </div>`;
            return;
        }

        xmlEl.textContent = xml;

        fetch('transform/bulletin.xsl')
            .then((r) => {
                if (!r.ok) throw new Error('Impossible de charger bulletin.xsl');
                return r.text();
            })
            .then((xslText) => applyXSLT(xml, xslText, renderEl))
            .catch((err) => {
                renderEl.innerHTML = `<div style="padding:40px;color:#b91c1c;">
                    <h2>Erreur de transformation</h2>
                    <p>${escapeText(err.message)}</p>
                    <p class="help-text">Astuce : servez le projet via un serveur local
                    (python -m http.server) car les navigateurs bloquent le fetch en file://</p>
                </div>`;
                console.error(err);
            });

        document.getElementById('downloadXmlBtn').addEventListener('click', () => {
            downloadFile('bulletin.xml', xml, 'application/xml');
        });

        document.getElementById('downloadPdfBtn').addEventListener('click', () => {
            if (typeof html2pdf === 'undefined') {
                alert('La librairie html2pdf n\'est pas disponible (connexion internet ?).');
                return;
            }
            const element = renderEl.cloneNode(true);
            html2pdf()
                .set({
                    margin:       [10, 10, 10, 10],
                    filename:     'bulletin.pdf',
                    image:        { type: 'jpeg', quality: 0.98 },
                    html2canvas:  { scale: 2, useCORS: true },
                    jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
                })
                .from(element)
                .save();
        });
    }

    /* -------- Applique la transformation XSLT -------- */
    function applyXSLT(xmlString, xslString, target) {
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xmlString, 'application/xml');
        const xslDoc = parser.parseFromString(xslString, 'application/xml');

        const parseErr = xmlDoc.querySelector('parsererror') || xslDoc.querySelector('parsererror');
        if (parseErr) throw new Error('Parsing XML/XSL : ' + parseErr.textContent);

        if (typeof XSLTProcessor === 'undefined') {
            throw new Error('Votre navigateur ne supporte pas XSLTProcessor.');
        }

        const xsltProc = new XSLTProcessor();
        xsltProc.importStylesheet(xslDoc);
        const fragment = xsltProc.transformToFragment(xmlDoc, document);

        target.innerHTML = '';
        target.appendChild(fragment);
    }


    /* ============================================================
       Utilitaires
       ============================================================ */
    function escapeText(s) {
        return String(s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
    }
    function escapeAttr(s) {
        return escapeText(s).replace(/"/g, '&quot;');
    }
    function downloadFile(name, content, mime) {
        const blob = new Blob([content], { type: mime });
        const url  = URL.createObjectURL(blob);
        const a    = document.createElement('a');
        a.href     = url;
        a.download = name;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

})();
