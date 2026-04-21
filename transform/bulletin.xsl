<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0"
                xmlns:xsl="http://www.w3.org/1999/XSL/Transform">

    <xsl:output method="html" indent="yes" encoding="UTF-8" />

    <!-- Clé d'indexation : regrouper les matières par @domaine -->
    <xsl:key name="byDomaine" match="matiere" use="@domaine" />

    <!-- ============================================================
         Template racine
         ============================================================ -->
    <xsl:template match="/bulletin">

        <!-- Moyenne générale : somme(note × coef) / somme(coef) -->
        <xsl:variable name="totalPondere">
            <xsl:call-template name="sumPondere">
                <xsl:with-param name="items" select="matieres/matiere" />
            </xsl:call-template>
        </xsl:variable>
        <xsl:variable name="totalCoef">
            <xsl:call-template name="sumCoef">
                <xsl:with-param name="items" select="matieres/matiere" />
            </xsl:call-template>
        </xsl:variable>
        <xsl:variable name="moyenne" select="$totalPondere div $totalCoef" />

        <div class="bulletin-doc">

            <!-- En-tête officiel -->
            <div class="bulletin-head">
                <div class="head-left">
                    <div class="rep">République · Ministère de l'Éducation</div>
                    <div class="school"><xsl:value-of select="@etablissement" /></div>
                </div>
                <div class="head-center">
                    <h1>Bulletin de Notes</h1>
                    <div class="sub">
                        <xsl:value-of select="periode/trimestre" />
                        <xsl:text> — Année scolaire </xsl:text>
                        <xsl:value-of select="periode/annee" />
                    </div>
                </div>
                <div class="head-right">
                    <div class="label">Matricule</div>
                    <div class="value"><xsl:value-of select="etudiant/matricule" /></div>
                </div>
            </div>

            <!-- Identité élève (tableau sobre) -->
            <table class="id-table">
                <tr>
                    <th>Nom</th>
                    <td><xsl:value-of select="etudiant/nom"/></td>
                    <th>Prénom</th>
                    <td><xsl:value-of select="etudiant/prenom"/></td>
                </tr>
                <tr>
                    <th>Classe</th>
                    <td><xsl:value-of select="etudiant/classe"/></td>
                    <th>Enseignant(e)</th>
                    <td><xsl:value-of select="etudiant/enseignant"/></td>
                </tr>
            </table>

            <!-- Tableau principal : regroupement par domaine -->
            <table class="notes-table">
                <thead>
                    <tr>
                        <th class="col-n">N°</th>
                        <th>Discipline</th>
                        <th class="col-note">Note /20</th>
                        <th class="col-coef">Coef.</th>
                        <th class="col-total">Note × Coef.</th>
                        <th>Appréciation</th>
                    </tr>
                </thead>
                <tbody>
                    <!-- Itère sur les domaines uniques (Muenchian grouping XSLT 1.0) -->
                    <xsl:for-each select="matieres/matiere[generate-id() = generate-id(key('byDomaine', @domaine)[1])]">

                        <xsl:variable name="domaine" select="@domaine" />
                        <xsl:variable name="items" select="key('byDomaine', $domaine)" />

                        <xsl:variable name="grpPondere">
                            <xsl:call-template name="sumPondere">
                                <xsl:with-param name="items" select="$items" />
                            </xsl:call-template>
                        </xsl:variable>
                        <xsl:variable name="grpCoef">
                            <xsl:call-template name="sumCoef">
                                <xsl:with-param name="items" select="$items" />
                            </xsl:call-template>
                        </xsl:variable>
                        <xsl:variable name="grpMoyenne" select="$grpPondere div $grpCoef" />

                        <!-- Ligne d'en-tête du domaine -->
                        <tr class="group-header">
                            <td colspan="6"><xsl:value-of select="$domaine" /></td>
                        </tr>

                        <!-- Lignes des matières du domaine -->
                        <xsl:for-each select="$items">
                            <tr>
                                <td class="col-n"><xsl:value-of select="position()" /></td>
                                <td><xsl:value-of select="intitule" /></td>
                                <td class="col-note"><xsl:value-of select="note" /></td>
                                <td class="col-coef"><xsl:value-of select="coefficient" /></td>
                                <td class="col-total"><xsl:value-of select="format-number(note * coefficient, '0.00')" /></td>
                                <td>
                                    <xsl:call-template name="appreciationMatiere">
                                        <xsl:with-param name="n" select="note" />
                                    </xsl:call-template>
                                </td>
                            </tr>
                        </xsl:for-each>

                        <!-- Sous-total du domaine -->
                        <tr class="group-subtotal">
                            <td colspan="3">Moyenne du domaine</td>
                            <td class="col-coef"><xsl:value-of select="$grpCoef" /></td>
                            <td class="col-total"><xsl:value-of select="format-number($grpPondere, '0.00')" /></td>
                            <td><strong><xsl:value-of select="format-number($grpMoyenne, '0.00')" /> / 20</strong></td>
                        </tr>
                    </xsl:for-each>
                </tbody>
                <tfoot>
                    <tr>
                        <td colspan="3">Total général</td>
                        <td class="col-coef"><xsl:value-of select="$totalCoef" /></td>
                        <td class="col-total"><xsl:value-of select="format-number($totalPondere, '0.00')" /></td>
                        <td></td>
                    </tr>
                </tfoot>
            </table>

            <!-- Synthèse : moyenne / mention / décision -->
            <table class="summary-table">
                <tr>
                    <th>Moyenne générale</th>
                    <td><strong><xsl:value-of select="format-number($moyenne, '0.00')" /> / 20</strong></td>
                    <th>Mention</th>
                    <td>
                        <xsl:choose>
                            <xsl:when test="$moyenne &lt; 10">Doit fournir plus d'efforts</xsl:when>
                            <xsl:when test="$moyenne &lt; 12">Passable</xsl:when>
                            <xsl:when test="$moyenne &lt; 14">Encouragements</xsl:when>
                            <xsl:when test="$moyenne &lt; 16">Tableau d'honneur</xsl:when>
                            <xsl:otherwise>Félicitations du conseil</xsl:otherwise>
                        </xsl:choose>
                    </td>
                    <th>Décision</th>
                    <td>
                        <xsl:choose>
                            <xsl:when test="$moyenne &gt;= 10">Admis(e) en classe supérieure</xsl:when>
                            <xsl:otherwise>Redoublement conseillé</xsl:otherwise>
                        </xsl:choose>
                    </td>
                </tr>
            </table>

            <!-- Vie scolaire -->
            <xsl:if test="vie_scolaire">
                <table class="life-table">
                    <tr>
                        <th colspan="6">Vie scolaire</th>
                    </tr>
                    <tr>
                        <th>Absences</th>
                        <td><xsl:value-of select="vie_scolaire/absences" /> demi-journée(s)</td>
                        <th>Retards</th>
                        <td><xsl:value-of select="vie_scolaire/retards" /></td>
                        <th>Conduite</th>
                        <td><xsl:value-of select="vie_scolaire/conduite" /></td>
                    </tr>
                </table>
            </xsl:if>

            <!-- Appréciation générale -->
            <xsl:if test="appreciation">
                <div class="appreciation">
                    <div class="box-title">Appréciation générale de l'enseignant(e)</div>
                    <p><xsl:value-of select="appreciation" /></p>
                </div>
            </xsl:if>

            <!-- Signatures -->
            <table class="sign-table">
                <tr>
                    <td>
                        <div class="sign-label">Signature de l'enseignant(e)</div>
                        <div class="sign-line"></div>
                    </td>
                    <td>
                        <div class="sign-label">Signature des parents</div>
                        <div class="sign-line"></div>
                    </td>
                    <td>
                        <div class="sign-label">Cachet de l'école</div>
                        <div class="sign-line"></div>
                    </td>
                </tr>
            </table>

        </div>
    </xsl:template>

    <!-- ============================================================
         Templates nommés
         ============================================================ -->

    <!-- Appréciation textuelle par matière -->
    <xsl:template name="appreciationMatiere">
        <xsl:param name="n" />
        <xsl:choose>
            <xsl:when test="$n &lt; 10">Insuffisant</xsl:when>
            <xsl:when test="$n &lt; 12">Passable</xsl:when>
            <xsl:when test="$n &lt; 14">Assez Bien</xsl:when>
            <xsl:when test="$n &lt; 16">Bien</xsl:when>
            <xsl:otherwise>Très Bien</xsl:otherwise>
        </xsl:choose>
    </xsl:template>

    <!-- Somme de (note × coefficient) -->
    <xsl:template name="sumPondere">
        <xsl:param name="items" />
        <xsl:param name="acc" select="0" />
        <xsl:choose>
            <xsl:when test="$items">
                <xsl:call-template name="sumPondere">
                    <xsl:with-param name="items" select="$items[position() &gt; 1]" />
                    <xsl:with-param name="acc" select="$acc + ($items[1]/note * $items[1]/coefficient)" />
                </xsl:call-template>
            </xsl:when>
            <xsl:otherwise>
                <xsl:value-of select="$acc" />
            </xsl:otherwise>
        </xsl:choose>
    </xsl:template>

    <!-- Somme des coefficients -->
    <xsl:template name="sumCoef">
        <xsl:param name="items" />
        <xsl:param name="acc" select="0" />
        <xsl:choose>
            <xsl:when test="$items">
                <xsl:call-template name="sumCoef">
                    <xsl:with-param name="items" select="$items[position() &gt; 1]" />
                    <xsl:with-param name="acc" select="$acc + $items[1]/coefficient" />
                </xsl:call-template>
            </xsl:when>
            <xsl:otherwise>
                <xsl:value-of select="$acc" />
            </xsl:otherwise>
        </xsl:choose>
    </xsl:template>

</xsl:stylesheet>
