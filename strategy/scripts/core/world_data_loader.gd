class_name WorldDataLoader
extends RefCounted

## Loads a scenario manifest and the records it references from res://data.
## Returns a structured result; validation errors are never silently ignored.

static func load_scenario(scenario_path: String) -> Dictionary:
	var errors := PackedStringArray()
	var scenario_variant: Variant = _read_json(scenario_path, errors)

	if not scenario_variant is Dictionary:
		if errors.is_empty():
			errors.append("Scenario file must contain a JSON object: %s" % scenario_path)
		return _failure(errors)

	var scenario: Dictionary = scenario_variant
	var countries: Array = []
	var regions: Array = []

	var country_ids: Variant = scenario.get("country_ids", [])
	if not country_ids is Array:
		errors.append("scenario.country_ids must be an array.")
	else:
		for country_id_variant in country_ids:
			var country_id := str(country_id_variant)
			var country_path := "res://data/countries/%s.json" % country_id
			var country_record: Variant = _read_json(country_path, errors)
			if country_record is Dictionary:
				countries.append(country_record)
			elif country_record != null:
				errors.append("Country file must contain a JSON object: %s" % country_path)

	var region_ids: Variant = scenario.get("region_ids", [])
	if not region_ids is Array:
		errors.append("scenario.region_ids must be an array.")
	else:
		for region_id_variant in region_ids:
			var region_id := str(region_id_variant)
			var region_path := "res://data/regions/%s.json" % region_id
			var region_record: Variant = _read_json(region_path, errors)
			if region_record is Dictionary:
				regions.append(region_record)
			elif region_record != null:
				errors.append("Region file must contain a JSON object: %s" % region_path)

	if not errors.is_empty():
		return {
			"ok": false,
			"errors": errors,
			"scenario": scenario,
			"countries": countries,
			"regions": regions
		}

	errors.append_array(WorldDataValidator.validate_dataset(scenario, countries, regions))
	return {
		"ok": errors.is_empty(),
		"errors": errors,
		"scenario": scenario,
		"countries": countries,
		"regions": regions
	}


static func _read_json(path: String, errors: PackedStringArray) -> Variant:
	if not FileAccess.file_exists(path):
		errors.append("File not found: %s" % path)
		return null

	var file := FileAccess.open(path, FileAccess.READ)
	if file == null:
		errors.append("Could not open file: %s" % path)
		return null

	var parser := JSON.new()
	var parse_result := parser.parse(file.get_as_text())
	file.close()

	if parse_result != OK:
		errors.append("JSON parse error in %s at line %d: %s" % [
			path,
			parser.get_error_line(),
			parser.get_error_message()
		])
		return null

	return parser.data


static func _failure(errors: PackedStringArray) -> Dictionary:
	return {
		"ok": false,
		"errors": errors,
		"scenario": {},
		"countries": [],
		"regions": []
	}
