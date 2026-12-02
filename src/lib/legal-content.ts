export type LegalSection = {
  title: string;
  body: string;
  /** Points détaillés affichés en liste sous le paragraphe. */
  points?: string[];
};

/** Date de la dernière révision des pages juridiques (affichée en tête de page). */
export const LEGAL_LAST_UPDATED = "9 octobre 2026";

/** L’essentiel de chaque page juridique, résumé en quelques points. */
export const generalTermsHighlights = [
  "Publier, candidater et suivre les candidatures est gratuit ; les options de visibilité payantes sont annoncées avant toute souscription.",
  "Les e-mails de candidature et de réponse sont acheminés par la messagerie de Serasera, depuis une adresse d’envoi Serasera.",
  "Les trois badges (vérifié, vérifié + recommandé, recommandé) sont payants et valables un an ; la vérification reste validée par l’équipe Serasera.",
  "Les avis doivent être sincères et fondés sur un échange réel ; un seul avis par membre et par profil.",
];
export const privacyHighlights = [
  "Seules les données utiles au service sont traitées : compte, profil, publications, candidatures, avis et sécurité.",
  "Les e-mails transmis par Serasera passent par son prestataire d’envoi (SMTP) ; le contenu n’est pas réutilisé à d’autres fins.",
  "Les avis publiés sur un profil sont publics et signés du nom de leur auteur, qui peut les modifier ou les supprimer.",
  "Vous pouvez accéder à vos données et les rectifier depuis votre compte ou en contactant l’éditeur.",
];

/**
 * Projet éditorial à faire relire avant toute publication juridique définitive.
 * Les coordonnées d'identification de l'éditeur, de l'hébergeur et du contact
 * relatif aux données personnelles doivent être renseignées par Serasera.
 */
export const generalTermsSections: LegalSection[] = [
  {
    title: "Objet et acceptation",
    body: "Les présentes conditions encadrent l’accès et l’utilisation de Serasera, plateforme professionnelle consacrée aux offres d’emploi, stages, formations, événements, services et recherches d’opportunités. En créant un compte, en publiant un contenu ou en utilisant les fonctionnalités protégées, vous acceptez ces conditions. Elles complètent les règles affichées avant l’inscription.",
  },
  {
    title: "Services proposés",
    body: "Serasera permet notamment de consulter et publier des opportunités, créer un profil candidat ou entreprise, candidater, transmettre les documents demandés, suivre des profils, interagir avec le Réseau et gérer des candidatures. Certains espaces de visibilité ou services professionnels peuvent évoluer ; leurs éventuelles conditions et tarifs seront présentés avant toute souscription.",
  },
  {
    title: "Accès, compte et sécurité",
    body: "Certaines fonctionnalités nécessitent un compte. Vous devez fournir des informations sincères, exactes et tenues à jour, préserver la confidentialité de vos identifiants et signaler sans délai tout usage non autorisé. Il est interdit de créer un compte au nom d’un tiers, de contourner une restriction, d’utiliser des moyens automatisés non autorisés ou de perturber le fonctionnement de la plateforme.",
  },
  {
    title: "Règles de publication et obligations des recruteurs",
    body: "Toute offre ou publication doit être réelle, utile, compréhensible et liée à l’objet professionnel de Serasera. Le recruteur ou l’auteur reste responsable de son contenu, de sa conformité au droit applicable et des échanges engagés avec les candidats. Sont interdits notamment les contenus trompeurs, discriminatoires, frauduleux, hors sujet, portant atteinte aux droits d’autrui ou demandant un paiement pour accéder à une candidature ou à un recrutement.",
  },
  {
    title: "Candidatures, documents et échanges",
    body: "Le candidat choisit les informations, le message et les documents transmis pour une candidature. Le recruteur destinataire ne peut les utiliser qu’aux fins du recrutement ou de l’opportunité concernée ; il lui est interdit de les vendre, de les diffuser ou de les exploiter pour une autre finalité sans l’accord de la personne concernée. Les échanges par e-mail, y compris les copies envoyées au candidat, restent sous la responsabilité de leurs expéditeurs et destinataires.",
  },
  {
    title: "Visibilité des profils et contenus",
    body: "Les éléments rendus publics par leur auteur — par exemple le nom de profil, l’entreprise, le titre, la description, les réactions ou les publications — peuvent être visibles par les visiteurs de Serasera selon les réglages et la nature du contenu. Les coordonnées de contact, les profils anonymes et les documents de candidature sont traités selon les options affichées dans l’interface et ne doivent pas être republiés sans autorisation.",
  },
  {
    title: "Envoi des e-mails de candidature par Serasera",
    body: "Lorsqu’une candidature, une copie au candidat ou une réponse du recruteur est transmise depuis la plateforme, le message est envoyé par le serveur de messagerie (SMTP) de Serasera, depuis une adresse d’expédition appartenant à Serasera. Il peut donc apparaître comme envoyé « au nom de Serasera » ou sous le nom du candidat ou du recruteur associé à cette adresse.",
    points: [
      "En publiant une offre, le recruteur accepte que les candidatures lui parviennent de cette manière et que ses réponses envoyées depuis son espace partent de l’adresse Serasera.",
      "L’adresse de réponse (« Répondre à ») est celle de la personne concernée : candidat pour une candidature, recruteur pour une réponse. Les échanges suivants se font directement entre eux.",
      "Le candidat reçoit une copie de sa candidature. Il appartient à chacun de vérifier ses courriers indésirables et ses filtres de messagerie.",
      "Serasera n’utilise pas le contenu de ces messages à d’autres fins que leur acheminement, la sécurité, la prévention des abus et l’assistance.",
    ],
  },
  {
    title: "Badges de confiance",
    body: "Certains profils affichent un badge à côté de leur nom. Un badge signale une vérification ou une recommandation ; il ne constitue pas une garantie de Serasera sur la qualité d’une offre, d’une prestation ou d’un recrutement.",
    points: [
      "Badge vérifié (bleu, standard) : option payante, attribuée après examen de la demande et validation par l’équipe Serasera (Super administrateur). Valable un an, renouvelable, et retirable en cas de manquement.",
      "Badge vérifié + recommandé (bouclier doré, « Gold ») : affiché lorsque le badge vérifié et l’option « Recommandé » sont actifs en même temps, qu’ils aient été obtenus ensemble ou séparément. Valable un an.",
      "Badge recommandé (étoile or) : option payante pour un profil, vérifié ou non. Elle est accordée lorsque plus de 50 % des avis reçus recommandent le profil, critère contrôlé par l’équipe Serasera avant l’activation. Valable un an.",
      "Tarifs annuels : vérifié 15 000 Ar, vérifié + recommandé 20 000 Ar, recommandé 10 000 Ar (voir la page Tarification).",
      "La demande s’effectue depuis l’espace Compte, en déclarant le paiement (moyen et référence). L’équipe Serasera vérifie le paiement puis approuve ou refuse la demande ; le badge est alors actif pendant un an. Un membre peut demander un badge à tout moment, même s’il en possède déjà un : un badge encore actif est prolongé d’un an à partir de sa date de fin.",
    ],
  },
  {
    title: "Avis et recommandations",
    body: "Les membres connectés peuvent laisser un avis public sur un profil (une note de 1 à 5, une recommandation et un commentaire facultatif). L’avis est signé du nom de son auteur, qui peut le modifier ou le supprimer à tout moment.",
    points: [
      "Un seul avis par membre et par profil ; il est impossible d’évaluer son propre profil.",
      "L’avis doit être sincère, fondé sur un échange ou une collaboration réels, et ne contenir ni propos injurieux, ni données personnelles d’un tiers, ni contrepartie.",
      "Serasera peut retirer un avis non conforme ou manifestement trompeur, sans pour autant contrôler chaque avis a priori.",
    ],
  },
  {
    title: "Modération, suspension et suppression",
    body: "Serasera peut examiner un signalement, retirer un contenu, limiter une fonctionnalité, suspendre ou bannir un compte lorsqu’un comportement ou une publication contrevient aux présentes conditions, compromet la sécurité de la communauté ou expose des personnes à un risque. Lorsque le contexte le permet, une explication ou une possibilité de correction peut être proposée. Ces mesures ne retirent pas à l’auteur sa responsabilité propre.",
  },
  {
    title: "Propriété intellectuelle et contenus des membres",
    body: "Les éléments d’identité, interfaces, marques, textes et composants propres à Serasera sont protégés. Vous conservez vos droits sur les contenus que vous publiez, tout en autorisant Serasera à les héberger, reproduire techniquement, afficher et organiser dans la plateforme pour fournir le service, pendant la durée nécessaire à cette finalité. Vous garantissez disposer des droits nécessaires sur les contenus, images et documents transmis.",
  },
  {
    title: "Responsabilité",
    body: "Serasera agit comme plateforme technique de diffusion, de mise en relation et d’échanges. Elle ne garantit ni la conclusion d’un recrutement, ni la qualité, l’exactitude, la disponibilité ou la licéité de chaque publication déposée par un membre. Les utilisateurs doivent vérifier les informations avant de candidater, recruter, conclure un accord ou transmettre des documents. Dans les limites du droit applicable, la responsabilité de Serasera ne peut être engagée qu’en cas de manquement qui lui est directement imputable.",
  },
  {
    title: "Évolution des conditions et différends",
    body: "Serasera peut faire évoluer les présentes conditions afin de tenir compte de ses services et des règles applicables. La version applicable est celle affichée lors de l’utilisation du service. En cas de différend, les parties rechercheront d’abord une solution amiable, sous réserve des règles impératives applicables et de la compétence des juridictions concernées.",
  },
];

export const privacyPolicySections: LegalSection[] = [
  {
    title: "Données concernées",
    body: "Serasera traite les données nécessaires à la création et à la sécurité du compte, aux profils professionnels, aux offres et publications, aux candidatures et documents associés, aux interactions du Réseau, aux notifications et aux demandes de réinitialisation de mot de passe. Des données techniques de visite peuvent aussi être traitées pour la sécurité et la mesure d’audience.",
  },
  {
    title: "Finalités du traitement",
    body: "Ces données servent à fournir les fonctionnalités demandées, mettre en relation candidats et recruteurs, personnaliser les parcours pertinents, prévenir les abus, assurer le suivi administratif et répondre aux obligations applicables. Serasera ne doit utiliser les données qu’aux finalités présentées dans le service ou autorisées par les règles applicables.",
  },
  {
    title: "Visibilité et destinataires",
    body: "Les données sont accessibles aux personnes et services strictement nécessaires : le membre concerné, les recruteurs destinataires d’une candidature, les administrateurs habilités et les prestataires techniques d’hébergement, stockage ou messagerie intervenant pour Serasera. Les éléments publics d’un profil ou d’une publication peuvent être consultés par les visiteurs selon les réglages et la nature du contenu.",
  },
  {
    title: "Messagerie et e-mails transmis par Serasera",
    body: "Les candidatures, copies et réponses envoyées depuis la plateforme sont acheminées par le prestataire d’envoi d’e-mails (SMTP) de Serasera, depuis une adresse d’expédition Serasera, avec l’adresse de la personne concernée en adresse de réponse.",
    points: [
      "Données traitées pour l’envoi : noms, adresses e-mail de l’expéditeur et du destinataire, objet, message et pièces jointes choisies.",
      "Le journal d’envoi conserve uniquement l’état technique de la remise (acceptée ou en échec), sans le contenu du message.",
      "Le contenu des e-mails n’est pas exploité à des fins publicitaires ni transmis à des tiers autres que le prestataire d’envoi.",
    ],
  },
  {
    title: "Avis publiés sur les profils",
    body: "Un avis laissé sur un profil est public : il affiche le nom, la photo et le titre de son auteur, la note, la recommandation, le commentaire et la date. Les moyennes et taux de recommandation calculés à partir des avis servent à l’affichage du profil et à l’attribution des badges recommandé et vérifié + recommandé.",
    points: [
      "L’auteur peut modifier ou supprimer son avis à tout moment ; la suppression du compte entraîne celle de ses avis.",
      "Le propriétaire du profil est notifié lors d’un premier avis, sans accès à des données autres que celles affichées publiquement.",
    ],
  },
  {
    title: "Sécurité et durée de conservation",
    body: "Les mesures de sécurité sont adaptées à la nature des traitements. Les données de compte et de candidature sont conservées pour la durée utile au service et selon les règles de conservation à formaliser par l’éditeur. Les journaux d’adresses IP de visite sont réservés au Super administrateur et expirent au plus tard après 90 jours.",
  },
  {
    title: "Cookies, session et mesure d’audience",
    body: "Serasera utilise les mécanismes techniques nécessaires à la session, à la sécurité et au fonctionnement des préférences. Pour mesurer l’audience, la plateforme déduplique les visites quotidiennes à partir d’une empreinte technique côté serveur ; la première page consultée peut être enregistrée à des fins de sécurité et de statistiques. Les visiteurs peuvent exprimer leur choix concernant les cookies via le message présenté lors de la première visite.",
  },
  {
    title: "Vos droits et demandes",
    body: "Vous pouvez demander l’accès, la rectification ou la mise à jour des informations de votre compte lorsque ces droits s’appliquent. Les paramètres de profil et les outils de compte constituent le premier moyen de gérer vos données. Pour toute demande relative aux données personnelles, contactez l’éditeur par le canal de support indiqué sur la plateforme. Les coordonnées complètes du responsable de traitement doivent être ajoutées avant la version juridique définitive.",
  },
];

export const legalNoticeSections: LegalSection[] = [
  {
    title: "Éditeur du site",
    body: "Éditeur : Serasera Corporation. La dénomination complète, la forme juridique, l’adresse du siège, le numéro d’immatriculation et les coordonnées de contact de l’éditeur doivent être renseignés ici avant la publication juridique définitive.",
  },
  {
    title: "Responsable de la publication",
    body: "Le nom, la fonction et les coordonnées de la personne responsable de la publication doivent être communiqués par l’éditeur et ajoutés à cette page avant sa validation définitive.",
  },
  {
    title: "Hébergement et infrastructure",
    body: "La plateforme est fournie au moyen d’une infrastructure cloud. Les coordonnées de l’hébergeur technique, son adresse et son moyen de contact doivent être complétés par l’éditeur dans la version juridique définitive.",
  },
  {
    title: "Contact et signalement",
    body: "Pour signaler un contenu, demander une modération, exercer un droit relatif aux données personnelles ou contacter l’éditeur, utilisez le canal de support indiqué sur Serasera. L’adresse de contact officielle doit être ajoutée ici par l’éditeur.",
  },
  {
    title: "Propriété intellectuelle",
    body: "La marque Serasera, son identité visuelle, ses interfaces, ses textes et ses composants sont protégés. Toute reproduction ou réutilisation en dehors des usages autorisés par Serasera ou par la loi nécessite l’accord préalable de l’éditeur. Les contenus des membres restent soumis aux droits et responsabilités définis dans les Conditions générales d’utilisation.",
  },
  {
    title: "Mise à jour des informations",
    body: "Les présentes mentions légales doivent être mises à jour lorsque l’identité de l’éditeur, le responsable de publication, l’hébergement, le contact ou les services évoluent. Elles sont à faire vérifier par un professionnel du droit avant tout usage juridique définitif.",
  },
];
