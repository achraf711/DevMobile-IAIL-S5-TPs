import { useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type Categorie = 'Cours' | 'Transport' | 'Vie';

type Depense = {
  id: number;
  libelle: string;
  montant: number;
  categorie: Categorie;
  validee: boolean;
};

type Filtre = 'toutes' | 'attente';

type CarteDepenseProps = {
  depense: Depense;
  enEdition: boolean;
  onBasculerStatut: (id: number) => void;
  onModifier: (depense: Depense) => void;
  onSupprimer: (id: number) => void;
};

const BUDGET_INITIAL = 200;
const CATEGORIES: Categorie[] = ['Cours', 'Transport', 'Vie'];

function formaterMontant(valeur: number): string {
  const arrondi = Math.round(valeur * 100) / 100;
  return Number.isInteger(arrondi) ? String(arrondi) : arrondi.toFixed(2).replace(/0$/, '');
}

function CarteDepense({
  depense,
  enEdition,
  onBasculerStatut,
  onModifier,
  onSupprimer,
}: CarteDepenseProps) {
  return (
    <View style={[styles.carte, enEdition && styles.carteEnEdition]}>
      <View style={styles.carteEntete}>
        <Text style={styles.libelleCarte}>
          {depense.libelle} : {formaterMontant(depense.montant)} MAD
        </Text>
        <View
          style={[
            styles.badge,
            depense.validee ? styles.badgeValidee : styles.badgeAttente,
          ]}
        >
          <Text
            style={
              depense.validee ? styles.texteBadgeValidee : styles.texteBadgeAttente
            }
          >
            {depense.validee ? 'Validée' : 'En attente'}
          </Text>
        </View>
      </View>

      <Text style={styles.categorieCarte}>{depense.categorie}</Text>

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          onPress={() => onBasculerStatut(depense.id)}
          style={styles.boutonClair}
        >
          <Text style={styles.texteClair}>
            {depense.validee ? 'En attente' : 'Valider'}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => onModifier(depense)}
          style={styles.boutonClair}
        >
          <Text style={styles.texteClair}>Modifier</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => onSupprimer(depense.id)}
          style={styles.boutonSupprimer}
        >
          <Text style={styles.texteSupprimer}>Supprimer</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function App() {
  const [depenses, setDepenses] = useState<Depense[]>([
    { id: 1, libelle: 'Cahier', montant: 35, categorie: 'Cours', validee: true },
    { id: 2, libelle: 'Transport', montant: 20, categorie: 'Transport', validee: false },
    { id: 3, libelle: 'Livre', montant: 120, categorie: 'Cours', validee: true },
    { id: 4, libelle: 'Café', montant: 15, categorie: 'Vie', validee: false },
  ]);

  const [libelle, setLibelle] = useState('');
  const [montantTexte, setMontantTexte] = useState('');
  const [categorie, setCategorie] = useState<Categorie>('Cours');
  const [idEdition, setIdEdition] = useState<number | null>(null);
  const [filtre, setFiltre] = useState<Filtre>('toutes');
  const [message, setMessage] = useState('');
  const [estErreur, setEstErreur] = useState(false);

  const totalGeneral = depenses.reduce((acc, d) => acc + d.montant, 0);
  const totalValide = depenses
    .filter((d) => d.validee)
    .reduce((acc, d) => acc + d.montant, 0);
  const totalAttente = depenses
    .filter((d) => !d.validee)
    .reduce((acc, d) => acc + d.montant, 0);
  const differenceBudget = BUDGET_INITIAL - totalGeneral;

  const depensesAffichees =
    filtre === 'toutes' ? depenses : depenses.filter((d) => !d.validee);

  function reinitialiserFormulaire() {
    setLibelle('');
    setMontantTexte('');
    setCategorie('Cours');
    setIdEdition(null);
  }

  function validerEtSoumettre() {
    const libellePropre = libelle.trim();
    if (libellePropre.length === 0) {
      setEstErreur(true);
      setMessage('Veuillez saisir un libellé valide.');
      return;
    }

    const montantNormalise = montantTexte.trim().replace(',', '.');
    if (!/^\d+(\.\d{1,2})?$/.test(montantNormalise)) {
      setEstErreur(true);
      setMessage('Montant invalide (positif, max 2 décimales).');
      return;
    }

    const montantNombre = Number(montantNormalise);
    if (Number.isNaN(montantNombre) || montantNombre <= 0) {
      setEstErreur(true);
      setMessage('Le montant doit être supérieur à 0.');
      return;
    }

    if (idEdition !== null) {
      setDepenses((avant) =>
        avant.map((d) =>
          d.id === idEdition
            ? { ...d, libelle: libellePropre, montant: montantNombre, categorie }
            : d,
        ),
      );
      reinitialiserFormulaire();
      setEstErreur(false);
      setMessage('Dépense modifiée avec succès.');
      return;
    }

    setDepenses((avant) => {
      const id = avant.reduce((max, d) => Math.max(max, d.id), 0) + 1;
      return [
        ...avant,
        {
          id,
          libelle: libellePropre,
          montant: montantNombre,
          categorie,
          validee: false,
        },
      ];
    });
    reinitialiserFormulaire();
    setEstErreur(false);
    setMessage('Dépense ajoutée.');
  }

  function basculerStatut(id: number) {
    setDepenses((avant) =>
      avant.map((d) => (d.id === id ? { ...d, validee: !d.validee } : d)),
    );
    setEstErreur(false);
    setMessage('Statut mis à jour.');
  }

  function lancerModification(depense: Depense) {
    setLibelle(depense.libelle);
    setMontantTexte(String(depense.montant));
    setCategorie(depense.categorie);
    setIdEdition(depense.id);
    setEstErreur(false);
    setMessage(`Modification de "${depense.libelle}".`);
  }

  function annulerModification() {
    reinitialiserFormulaire();
    setEstErreur(false);
    setMessage('Modification annulée.');
  }

  function supprimerDepense(id: number) {
    setDepenses((avant) => avant.filter((d) => d.id !== id));
    if (idEdition === id) {
      reinitialiserFormulaire();
    }
    setEstErreur(false);
    setMessage('Dépense supprimée.');
  }

  return (
    <View style={styles.page}>
      <FlatList
        data={depensesAffichees}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <CarteDepense
            depense={item}
            enEdition={idEdition === item.id}
            onBasculerStatut={basculerStatut}
            onModifier={lancerModification}
            onSupprimer={supprimerDepense}
          />
        )}
        ListHeaderComponent={
          <View style={styles.entete}>
            <Text style={styles.titre}>CampusBudget</Text>
            <Text style={styles.sousTitre}>Mes dépenses étudiantes</Text>

            <View style={styles.resumeBloc}>
              <Text style={styles.totalPrincipal}>
                Total : {formaterMontant(totalGeneral)} MAD ({depenses.length} dépenses)
              </Text>
              <Text
                style={
                  differenceBudget >= 0 ? styles.budgetOk : styles.budgetDepasse
                }
              >
                {differenceBudget >= 0
                  ? `Budget restant : ${formaterMontant(differenceBudget)} MAD`
                  : `Budget dépassé de ${formaterMontant(Math.abs(differenceBudget))} MAD`}
              </Text>
              <View style={styles.detailsStats}>
                <Text style={styles.statDetail}>
                  Validé : {formaterMontant(totalValide)} MAD
                </Text>
                <Text style={styles.statDetail}>
                  En attente : {formaterMontant(totalAttente)} MAD
                </Text>
              </View>
            </View>

            <View style={styles.formulaire}>
              <TextInput
                placeholder="Libellé (ex. : Photocopies)"
                value={libelle}
                onChangeText={setLibelle}
                style={styles.champ}
              />
              <TextInput
                placeholder="Montant en MAD (ex. : 12.5)"
                value={montantTexte}
                onChangeText={setMontantTexte}
                keyboardType="decimal-pad"
                style={styles.champ}
              />

              <View style={styles.categoriesLigne}>
                {CATEGORIES.map((cat) => (
                  <Pressable
                    key={cat}
                    accessibilityRole="button"
                    onPress={() => setCategorie(cat)}
                    style={[
                      styles.boutonCategorie,
                      categorie === cat && styles.boutonCategorieActif,
                    ]}
                  >
                    <Text
                      style={[
                        styles.texteCategorie,
                        categorie === cat && styles.texteCategorieActif,
                      ]}
                    >
                      {cat}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <View style={styles.boutonsFormulaire}>
                <Pressable
                  accessibilityRole="button"
                  onPress={validerEtSoumettre}
                  style={styles.boutonPrincipal}
                >
                  <Text style={styles.texteBoutonPrincipal}>
                    {idEdition !== null ? 'Enregistrer' : 'Ajouter'}
                  </Text>
                </Pressable>
                {idEdition !== null && (
                  <Pressable
                    accessibilityRole="button"
                    onPress={annulerModification}
                    style={styles.boutonAnnuler}
                  >
                    <Text style={styles.texteAnnuler}>Annuler</Text>
                  </Pressable>
                )}
              </View>

              {message.length > 0 && (
                <Text style={estErreur ? styles.messageErreur : styles.messageInfo}>
                  {message}
                </Text>
              )}
            </View>

            <View style={styles.filtresLigne}>
              <Pressable
                accessibilityRole="button"
                onPress={() => setFiltre('toutes')}
                style={[
                  styles.boutonFiltre,
                  filtre === 'toutes' && styles.boutonFiltreActif,
                ]}
              >
                <Text
                  style={[
                    styles.texteFiltre,
                    filtre === 'toutes' && styles.texteFiltreActif,
                  ]}
                >
                  Toutes
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => setFiltre('attente')}
                style={[
                  styles.boutonFiltre,
                  filtre === 'attente' && styles.boutonFiltreActif,
                ]}
              >
                <Text
                  style={[
                    styles.texteFiltre,
                    filtre === 'attente' && styles.texteFiltreActif,
                  ]}
                >
                  En attente
                </Text>
              </Pressable>
            </View>
          </View>
        }
        ListEmptyComponent={
          <Text style={styles.vide}>
            {filtre === 'attente'
              ? 'Aucune dépense en attente.'
              : 'Aucune dépense enregistrée pour le moment.'}
          </Text>
        }
        contentContainerStyle={styles.contenu}
        keyboardShouldPersistTaps="handled"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#F2F7FD', paddingTop: 45 },
  contenu: { paddingHorizontal: 16, paddingBottom: 32 },
  entete: { marginBottom: 12 },
  titre: { fontSize: 26, fontWeight: '700', color: '#00235C' },
  sousTitre: { fontSize: 14, color: '#566278', marginBottom: 12 },
  resumeBloc: {
    backgroundColor: '#E7F0FF',
    borderRadius: 11,
    padding: 13,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#C5DAFA',
  },
  totalPrincipal: { fontSize: 16, fontWeight: '700', color: '#00235C' },
  budgetOk: { fontSize: 15, fontWeight: '600', color: '#167049', marginTop: 4 },
  budgetDepasse: { fontSize: 15, fontWeight: '700', color: '#B42318', marginTop: 4 },
  detailsStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  statDetail: { fontSize: 13, color: '#334155', fontWeight: '600' },
  formulaire: {
    backgroundColor: 'white',
    borderRadius: 11,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#DAE6F5',
  },
  champ: {
    borderWidth: 1,
    borderColor: '#B8CEE8',
    borderRadius: 8,
    backgroundColor: '#FAFBFD',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: '#00235C',
    marginBottom: 9,
  },
  categoriesLigne: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  boutonCategorie: {
    flex: 1,
    paddingVertical: 8,
    marginHorizontal: 3,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: '#B8CEE8',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
  },
  boutonCategorieActif: {
    backgroundColor: '#003796',
    borderColor: '#003796',
  },
  texteCategorie: { fontSize: 13, fontWeight: '600', color: '#00235C' },
  texteCategorieActif: { color: 'white' },
  boutonsFormulaire: { flexDirection: 'row' },
  boutonPrincipal: {
    flex: 1,
    backgroundColor: '#003796',
    borderRadius: 8,
    paddingVertical: 11,
    alignItems: 'center',
  },
  texteBoutonPrincipal: { color: 'white', fontSize: 15, fontWeight: '700' },
  boutonAnnuler: {
    marginLeft: 8,
    backgroundColor: '#E2E8F0',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 11,
    alignItems: 'center',
  },
  texteAnnuler: { color: '#334155', fontSize: 14, fontWeight: '600' },
  messageErreur: { color: '#B42318', marginTop: 8, fontSize: 13, fontWeight: '600' },
  messageInfo: { color: '#167049', marginTop: 8, fontSize: 13, fontWeight: '600' },
  filtresLigne: { flexDirection: 'row', marginBottom: 4 },
  boutonFiltre: {
    flex: 1,
    paddingVertical: 9,
    marginHorizontal: 3,
    borderRadius: 8,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#B8CEE8',
    alignItems: 'center',
  },
  boutonFiltreActif: {
    backgroundColor: '#00235C',
    borderColor: '#00235C',
  },
  texteFiltre: { fontSize: 14, fontWeight: '600', color: '#00235C' },
  texteFiltreActif: { color: 'white' },
  carte: {
    backgroundColor: 'white',
    borderRadius: 11,
    padding: 13,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#DAE6F5',
  },
  carteEnEdition: {
    borderColor: '#003796',
    borderWidth: 2,
  },
  carteEntete: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  libelleCarte: { fontSize: 16, fontWeight: '700', color: '#00235C', flex: 1 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  badgeValidee: { backgroundColor: '#DCFCE7' },
  badgeAttente: { backgroundColor: '#FEF3C7' },
  texteBadgeValidee: { color: '#167049', fontSize: 12, fontWeight: '700' },
  texteBadgeAttente: { color: '#995B19', fontSize: 12, fontWeight: '700' },
  categorieCarte: { fontSize: 13, color: '#566278', marginBottom: 10 },
  actions: { flexDirection: 'row', flexWrap: 'wrap' },
  boutonClair: {
    backgroundColor: '#E7F0FF',
    borderRadius: 7,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginRight: 8,
  },
  texteClair: { color: '#003796', fontSize: 13, fontWeight: '600' },
  boutonSupprimer: {
    backgroundColor: '#FEE2E2',
    borderRadius: 7,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  texteSupprimer: { color: '#B42318', fontSize: 13, fontWeight: '600' },
  vide: { textAlign: 'center', color: '#566278', marginTop: 24, fontSize: 14 },
});
