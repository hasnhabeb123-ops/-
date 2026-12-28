class_name WorldDataValidator
extends RefCounted

## Validates cross-record references after JSON files have been parsed.
## This does not replace full JSON Schema validation.

static func validate_dataset(scenario: Dictionary, countries: Array, regions: Array) -> PackedStringArray:
	var errors := PackedStringArray()
	var scenario_id := str(scenario.get("id", ""))

	if scenario_id.is_empty():
		errors.append("Scenario is missing a non-empty id.")
		return errors

	var declared_country_ids := _string_set(scenario.get("country_ids", []), "scenario.country_ids", errors)
	var declared_region_ids := _string_set(scenario.get("region_ids", []), "scenario.region_ids", errors)

	var country_by_id: Dictionary = {}
	for country_variant in countries:
		if not country_variant is Dictionary:
			errors.append("Country record is not a JSON object.")
			continue
		var country: Dictionary = country_variant
		var country_id := str(country.get("id", ""))
		if country_id.is_empty():
			errors.append("Country record is missing id.")
		elif country_by_id.has(country_id):
			errors.append("Duplicate country id: %s" % country_id)
		else:
			country_by_id[country_id] = country

	for country_id in declared_country_ids:
		if not country_by_id.has(country_id):
			errors.append("Scenario references missing country: %s" % country_id)
	for country_id in country_by_id.keys():
		if not declared_country_ids.has(country_id):
			errors.append("Loaded country is not declared by scenario: %s" % country_id)

	var region_by_id: Dictionary = {}
	for region_variant in regions:
		if not region_variant is Dictionary:
			errors.append("Region record is not a JSON object.")
			continue
		var region: Dictionary = region_variant
		var region_id := str(region.get("id", ""))
		if region_id.is_empty():
			errors.append("Region record is missing id.")
			continue
		if region_by_id.has(region_id):
			errors.append("Duplicate region id: %s" % region_id)
			continue
		region_by_id[region_id] = region

		if str(region.get("scenario_id", "")) != scenario_id:
			errors.append("Region %s belongs to a different scenario." % region_id)

		var owner_id := str(region.get("owner_country_id", ""))
		if not declared_country_ids.has(owner_id):
			errors.append("Region %s has owner outside scenario: %s" % [region_id, owner_id])

		var controller_value: Variant = region.get("controller_country_id")
		if controller_value != null and not declared_country_ids.has(str(controller_value)):
			errors.append("Region %s has controller outside scenario: %s" % [region_id, str(controller_value)])

	for region_id in declared_region_ids:
		if not region_by_id.has(region_id):
			errors.append("Scenario references missing region: %s" % region_id)
	for region_id in region_by_id.keys():
		if not declared_region_ids.has(region_id):
			errors.append("Loaded region is not declared by scenario: %s" % region_id)

	for region_id in region_by_id.keys():
		var region: Dictionary = region_by_id[region_id]
		var neighbors: Variant = region.get("neighbor_region_ids", [])
		if not neighbors is Array:
			errors.append("Region %s neighbor_region_ids must be an array." % region_id)
			continue

		var seen_neighbors: Dictionary = {}
		for neighbor_variant in neighbors:
			var neighbor_id := str(neighbor_variant)
			if seen_neighbors.has(neighbor_id):
				errors.append("Region %s lists duplicate neighbor %s." % [region_id, neighbor_id])
				continue
			seen_neighbors[neighbor_id] = true

			if not region_by_id.has(neighbor_id):
				errors.append("Region %s references missing neighbor %s." % [region_id, neighbor_id])
				continue

			var neighbor: Dictionary = region_by_id[neighbor_id]
			var reverse_neighbors: Variant = neighbor.get("neighbor_region_ids", [])
			if reverse_neighbors is Array and not reverse_neighbors.has(region_id):
				errors.append("Adjacency is not reciprocal: %s -> %s." % [region_id, neighbor_id])

	return errors


static func _string_set(value: Variant, field_name: String, errors: PackedStringArray) -> Dictionary:
	var result: Dictionary = {}
	if not value is Array:
		errors.append("%s must be an array." % field_name)
		return result

	for item in value:
		if not item is String or str(item).is_empty():
			errors.append("%s contains an invalid id." % field_name)
			continue
		var item_id := str(item)
		if result.has(item_id):
			errors.append("%s contains duplicate id: %s" % [field_name, item_id])
		result[item_id] = true

	return result
