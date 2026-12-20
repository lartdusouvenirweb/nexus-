from nexus.commands import list_downloads, system_info


def test_system_info_has_expected_fields():
    info = system_info()
    assert {"system", "release", "python"} <= info.keys()


def test_list_downloads_rejects_invalid_limit():
    try:
        list_downloads(0)
    except ValueError:
        pass
    else:
        raise AssertionError("ValueError attendu")
