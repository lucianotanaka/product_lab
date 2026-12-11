import json
import pathlib

locales = {
  "pt": {
    "select_linked_record": "Selecione um registro",
    "relationship_origin": "ORIGEM",
    "relationship_related_to": "RELACIONADO A",
    "relationship_supports": "SUPORTA",
    "relationship_drives": "IMPULSIONA",
    "relationship_derived_from": "DERIVADO DE",
    "relationship_impacts": "IMPACTA",
    "relationship_depends_on": "DEPENDE DE",
    "relationship_blocks": "BLOQUEIA",
    "relationship_references": "REFERENCIA",
    "relationship_decided_in": "DECIDIDO EM",
    "relationship_owned_by": "RESPONSAVEL",
    "relationship_approved_by": "APROVADO POR",
    "relationship_consulted_with": "CONSULTADO"
  },
  "en": {
    "select_linked_record": "Select a record",
    "relationship_origin": "ORIGIN",
    "relationship_related_to": "RELATED TO",
    "relationship_supports": "SUPPORTS",
    "relationship_drives": "DRIVES",
    "relationship_derived_from": "DERIVED FROM",
    "relationship_impacts": "IMPACTS",
    "relationship_depends_on": "DEPENDS ON",
    "relationship_blocks": "BLOCKS",
    "relationship_references": "REFERENCES",
    "relationship_decided_in": "DECIDED IN",
    "relationship_owned_by": "OWNED BY",
    "relationship_approved_by": "APPROVED BY",
    "relationship_consulted_with": "CONSULTED WITH"
  },
  "es": {
    "select_linked_record": "Seleccione un registro",
    "relationship_origin": "ORIGEN",
    "relationship_related_to": "RELACIONADO CON",
    "relationship_supports": "SOPORTA",
    "relationship_drives": "IMPULSA",
    "relationship_derived_from": "DERIVADO DE",
    "relationship_impacts": "IMPACTA",
    "relationship_depends_on": "DEPENDE DE",
    "relationship_blocks": "BLOQUEA",
    "relationship_references": "REFERENCIA",
    "relationship_decided_in": "DECIDIDO EN",
    "relationship_owned_by": "RESPONSABLE",
    "relationship_approved_by": "APROBADO POR",
    "relationship_consulted_with": "CONSULTADO CON"
  }
}

base = pathlib.Path("frontend/src/locales")
for lang, vals in locales.items():
    path = base / f"{lang}.json"
    data = json.loads(path.read_text(encoding="utf-8"))
    data.setdefault("decisions", {}).update(vals)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Updated {lang}.json")
