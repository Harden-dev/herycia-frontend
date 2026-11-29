<script setup lang="ts">
import '@/assets/landing.css'
import { Cookie } from '@lucide/vue'
import LandingFooter from '@/components/landing/LandingFooter.vue'
import LandingNavbar from '@/components/landing/LandingNavbar.vue'
import { BRAND_NAME } from '@/lib/brand'
import { isAnalyticsConfigured, openCookiePreferences } from '@/lib/analytics'

/**
 * Informations légales de l'éditeur.
 * TODO avant mise en ligne : remplacer chaque valeur « [À COMPLÉTER] ».
 */
const LEGAL = {
  company: '[À COMPLÉTER : raison sociale et forme juridique]',
  address: '[À COMPLÉTER : adresse du siège, Abidjan]',
  registration: '[À COMPLÉTER : numéro RCCM]',
  contactEmail: '[À COMPLÉTER : email de contact données personnelles]',
  host: '[À COMPLÉTER : hébergeur du serveur et pays]',
  updatedAt: '29 novembre 2026',
}

const storageItems = [
  { name: 'manyan_token, manyan_user', purpose: 'Garder la session ouverte dans l’espace salon.', kind: 'Nécessaire', duration: 'Jusqu’à la déconnexion' },
  { name: 'manyan_bookings', purpose: 'Retrouver vos rendez-vous sur ce téléphone, sans compte.', kind: 'Nécessaire', duration: 'Sur votre appareil, jusqu’à effacement' },
  { name: 'manyan_payment_attempt', purpose: 'Suivre un paiement d’abonnement en cours.', kind: 'Nécessaire', duration: 'Le temps du paiement' },
  { name: 'manyan_cookie_consent', purpose: 'Mémoriser votre choix sur les cookies.', kind: 'Nécessaire', duration: '13 mois maximum' },
  { name: '_ga, _ga_*', purpose: 'Google Analytics : compter les visites et leur origine.', kind: 'Avec votre accord', duration: '13 mois' },
  { name: '_clck, _clsk', purpose: 'Microsoft Clarity : comprendre l’usage de la page d’accueil.', kind: 'Avec votre accord', duration: '1 jour à 12 mois' },
]

const sections = [
  { id: 'responsable', title: 'Qui est responsable de vos données' },
  { id: 'donnees', title: 'Les données que nous traitons' },
  { id: 'finalites', title: 'Pourquoi nous les utilisons' },
  { id: 'destinataires', title: 'Qui peut y accéder' },
  { id: 'conservation', title: 'Combien de temps nous les gardons' },
  { id: 'cookies', title: 'Cookies et mesure d’audience' },
  { id: 'securite', title: 'Sécurité' },
  { id: 'droits', title: 'Vos droits' },
]
</script>

<template>
  <div class="landing-page min-h-screen">
    <LandingNavbar />

    <main class="px-4 py-14 md:px-10 md:py-20">
      <article class="mx-auto max-w-3xl">
        <header class="border-b border-foreground/10 pb-10">
          <p class="text-sm font-medium tracking-wide text-primary-700 uppercase">Confidentialité</p>
          <h1 class="mt-3 font-display text-4xl font-semibold tracking-tight md:text-5xl">
            Politique de <span class="landing-serif text-primary-600">confidentialité</span>
          </h1>
          <p class="mt-5 text-lg leading-relaxed text-muted-foreground">
            {{ BRAND_NAME }} aide les salons de coiffure à gérer leurs rendez-vous et leur file
            d’attente. Cette page explique, simplement, quelles données passent par le service, ce
            que nous en faisons et comment exercer vos droits.
          </p>
          <p class="mt-4 text-sm text-muted-foreground">Dernière mise à jour : {{ LEGAL.updatedAt }}</p>
        </header>

        <nav aria-label="Sommaire" class="mt-10 rounded-xl border border-foreground/10 bg-white/60 p-5">
          <p class="text-sm font-semibold">Sommaire</p>
          <ol class="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
            <li v-for="(section, index) in sections" :key="section.id">
              <a :href="`#${section.id}`" class="text-muted-foreground hover:text-foreground">
                {{ index + 1 }}. {{ section.title }}
              </a>
            </li>
          </ol>
        </nav>

        <div class="policy mt-12 space-y-14">
          <section id="responsable">
            <h2>1. Qui est responsable de vos données</h2>
            <p>
              Le service {{ BRAND_NAME }} est édité par <strong>{{ LEGAL.company }}</strong>,
              {{ LEGAL.address }}, {{ LEGAL.registration }}.
            </p>
            <p>Selon votre situation, le responsable n’est pas le même :</p>
            <ul>
              <li>
                <strong>Vous gérez un salon</strong> ({{ BRAND_NAME }} est votre outil) : nous sommes
                responsables des données de votre compte et de votre abonnement.
              </li>
              <li>
                <strong>Vous êtes client d’un salon</strong> (vous réservez, vous rejoignez la file) :
                c’est le salon qui décide de l’usage de vos données ; {{ BRAND_NAME }} les traite pour
                son compte, uniquement pour faire fonctionner le service. Pour toute demande, vous pouvez
                vous adresser au salon ou à nous.
              </li>
            </ul>
          </section>

          <section id="donnees">
            <h2>2. Les données que nous traitons</h2>
            <h3>Clients des salons</h3>
            <ul>
              <li>Votre nom et votre numéro de téléphone, saisis lors d’une réservation ou de l’arrivée au salon.</li>
              <li>Le rendez-vous : salon, prestation, coiffeur, date, heure et statut.</li>
              <li>Votre passage dans la file d’attente et l’historique de vos visites dans ce salon.</li>
            </ul>
            <h3>Salons et leurs équipes</h3>
            <ul>
              <li>Le nom, l’adresse email et le téléphone des membres de l’équipe, leur rôle et leur mot de passe (chiffré).</li>
              <li>Les informations du salon : nom, logo, prestations, tarifs, horaires.</li>
              <li>
                L’abonnement et ses paiements. Le paiement est réalisé chez notre prestataire de
                paiement : nous ne voyons jamais votre numéro de carte ni le code de votre compte Mobile Money.
              </li>
            </ul>
            <h3>Visiteurs du site</h3>
            <ul>
              <li>Seulement si vous l’acceptez : statistiques de visite (voir la partie « Cookies »).</li>
            </ul>
          </section>

          <section id="finalites">
            <h2>3. Pourquoi nous les utilisons</h2>
            <ul>
              <li><strong>Faire fonctionner le service</strong> : enregistrer un rendez-vous, afficher votre place dans la file, prévenir le salon de votre arrivée.</li>
              <li><strong>Gérer les comptes et les abonnements</strong> des salons, y compris la facturation.</li>
              <li><strong>Assurer la sécurité</strong> du service et prévenir les abus.</li>
              <li><strong>Améliorer le site</strong>, uniquement avec votre accord, grâce à la mesure d’audience.</li>
            </ul>
            <p>
              Nous ne vendons aucune donnée, et nous ne les utilisons pas pour de la publicité ciblée.
              Les données des clients d’un salon ne sont jamais partagées avec un autre salon.
            </p>
          </section>

          <section id="destinataires">
            <h2>4. Qui peut y accéder</h2>
            <ul>
              <li><strong>Le salon concerné</strong> et son équipe, selon le rôle de chacun.</li>
              <li><strong>L’équipe {{ BRAND_NAME }}</strong>, pour le support et la maintenance, dans la limite du nécessaire.</li>
              <li>
                <strong>Nos prestataires</strong>, qui ne peuvent pas utiliser les données pour leur propre compte :
                l’hébergeur du service ({{ LEGAL.host }}), les prestataires de paiement des abonnements
                (Paystack, GeniusPay) et, avec votre accord, Google (Google Analytics) et Microsoft (Clarity).
              </li>
            </ul>
            <p>
              Certains de ces prestataires peuvent traiter des données hors de Côte d’Ivoire. Nous ne
              faisons appel qu’à des prestataires qui offrent un niveau de protection suffisant.
            </p>
          </section>

          <section id="conservation">
            <h2>5. Combien de temps nous les gardons</h2>
            <ul>
              <li><strong>Compte salon</strong> : tant que le compte est actif, puis supprimé dans les 12 mois suivant sa fermeture.</li>
              <li><strong>Clients et rendez-vous</strong> : tant que le salon utilise {{ BRAND_NAME }}, ou jusqu’à ce que le salon les supprime.</li>
              <li><strong>Paiements</strong> : la durée imposée par les obligations comptables.</li>
              <li><strong>Statistiques de visite</strong> : 14 mois au maximum dans Google Analytics.</li>
            </ul>
          </section>

          <section id="cookies">
            <h2>6. Cookies et mesure d’audience</h2>
            <p>
              Le site utilise quelques éléments stockés sur votre appareil. Ceux qui sont nécessaires
              au service sont toujours actifs. Les outils de mesure d’audience ne démarrent qu’après votre
              accord, et uniquement sur les pages publiques : jamais dans l’espace de gestion des salons.
            </p>
            <ul>
              <li><strong>Google Analytics</strong> : pages vues et origine des visites, sur l’accueil et les pages de réservation. Les liens personnels de suivi de rendez-vous ne lui sont jamais transmis.</li>
              <li><strong>Microsoft Clarity</strong> : parcours anonymisés sur la page d’accueil seulement, champs de saisie masqués.</li>
            </ul>

            <div class="mt-6 overflow-x-auto rounded-xl border border-foreground/10 bg-white/60">
              <table class="w-full min-w-[34rem] text-left text-sm">
                <thead class="border-b border-foreground/10 text-xs text-muted-foreground uppercase">
                  <tr>
                    <th scope="col" class="px-4 py-3 font-medium">Nom</th>
                    <th scope="col" class="px-4 py-3 font-medium">À quoi il sert</th>
                    <th scope="col" class="px-4 py-3 font-medium">Type</th>
                    <th scope="col" class="px-4 py-3 font-medium">Durée</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-foreground/10">
                  <tr v-for="item in storageItems" :key="item.name">
                    <td class="px-4 py-3 font-mono text-xs">{{ item.name }}</td>
                    <td class="px-4 py-3">{{ item.purpose }}</td>
                    <td class="px-4 py-3 whitespace-nowrap">{{ item.kind }}</td>
                    <td class="px-4 py-3">{{ item.duration }}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <button
              v-if="isAnalyticsConfigured()"
              type="button"
              class="mt-6 inline-flex items-center gap-2 rounded-lg border border-foreground/15 bg-white px-4 py-2.5 text-sm font-medium transition-colors hover:bg-secondary focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
              @click="openCookiePreferences"
            >
              <Cookie class="size-4 text-primary-600" aria-hidden="true" />
              Modifier mes choix de cookies
            </button>
          </section>

          <section id="securite">
            <h2>7. Sécurité</h2>
            <p>
              Les échanges avec le site sont chiffrés (HTTPS), les mots de passe sont stockés sous forme
              chiffrée et chaque membre d’un salon n’accède qu’aux écrans prévus pour son rôle. Les liens
              de suivi de rendez-vous et de file d’attente sont personnels : ne les partagez qu’avec des
              personnes de confiance.
            </p>
          </section>

          <section id="droits">
            <h2>8. Vos droits</h2>
            <p>
              Conformément à la loi ivoirienne n° 2013-450 du 19 juin 2013 relative à la protection des
              données à caractère personnel, vous pouvez à tout moment :
            </p>
            <ul>
              <li>savoir quelles données nous avons sur vous et en obtenir une copie ;</li>
              <li>les faire corriger ou compléter ;</li>
              <li>demander leur suppression ;</li>
              <li>vous opposer à leur utilisation, ou retirer votre accord aux cookies de mesure d’audience.</li>
            </ul>
            <p>
              Écrivez-nous à <strong>{{ LEGAL.contactEmail }}</strong>. Nous répondons dans un délai d’un
              mois. Si vous êtes client d’un salon, vous pouvez aussi vous adresser directement au salon.
            </p>
            <p>
              Si vous estimez que vos droits ne sont pas respectés, vous pouvez saisir l’Autorité de
              Régulation des Télécommunications/TIC de Côte d’Ivoire (ARTCI), sur
              <a href="https://www.artci.ci" target="_blank" rel="noopener noreferrer">artci.ci</a>.
            </p>
            <p>
              Cette politique peut évoluer avec le service. En cas de changement important, le bandeau
              cookies vous sera de nouveau présenté.
            </p>
          </section>
        </div>
      </article>
    </main>

    <LandingFooter />
  </div>
</template>

<style scoped>
.policy section {
  scroll-margin-top: 6rem;
}
.policy h2 {
  font-family: var(--font-display);
  font-size: 1.5rem;
  font-weight: 600;
  letter-spacing: -0.01em;
}
.policy h3 {
  margin-top: 1.5rem;
  font-weight: 600;
}
.policy p,
.policy ul {
  margin-top: 1rem;
  line-height: 1.75;
  color: hsl(var(--foreground) / 0.8);
}
.policy ul {
  list-style: disc;
  padding-left: 1.25rem;
}
.policy li + li {
  margin-top: 0.5rem;
}
.policy a {
  text-decoration: underline;
  text-underline-offset: 2px;
}
</style>
