import { CONTATO, SITE_PEDRO } from "./site";

/**
 * JSON-LD `Person`: só fatos da SPEC §1 (nome, Fortaleza-CE, UFC e FGV, Ailow e Copel).
 * Sem idade, e-mail ou telefone. Sem cargo/headline até a W6 trazer o texto escolhido.
 */
export function jsonLdPessoa() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: SITE_PEDRO.nome,
    url: `${SITE_PEDRO.url}/`,
    address: { "@type": "PostalAddress", addressLocality: "Fortaleza", addressRegion: "CE", addressCountry: "BR" },
    alumniOf: [
      { "@type": "CollegeOrUniversity", name: "Universidade Federal do Ceará" },
      { "@type": "CollegeOrUniversity", name: "Fundação Getulio Vargas" },
    ],
    worksFor: [
      { "@type": "Organization", name: "Ailow", url: SITE_PEDRO.apexUrl },
      { "@type": "Organization", name: "Copel" },
    ],
    sameAs: [CONTATO.linkedin],
  };
}
