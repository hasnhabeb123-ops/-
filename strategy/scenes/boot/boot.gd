extends Control

@onready var status_label: Label = $MarginContainer/VBoxContainer/StatusLabel
@onready var details_label: Label = $MarginContainer/VBoxContainer/DetailsLabel

const TEST_SCENARIO_PATH := "res://data/scenarios/fixture_two_countries.json"


func _ready() -> void:
	var result := WorldDataLoader.load_scenario(TEST_SCENARIO_PATH)
	if result.get("ok", false):
		status_label.text = "DATA CHECK: PASSED"
		details_label.text = "Scenario: %s\nCountries loaded: %d\nRegions loaded: %d\n\nSynthetic fixture only — not historical game data." % [
			result["scenario"].get("id", "unknown"),
			result["countries"].size(),
			result["regions"].size()
		]
	else:
		status_label.text = "DATA CHECK: FAILED"
		var messages: PackedStringArray = result.get("errors", PackedStringArray())
		details_label.text = "\n".join(messages)
