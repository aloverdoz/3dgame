extends SceneTree
var pack=PCKPacker.new()
func collect(dir):
 for file in DirAccess.get_files_at(dir):
  if file.ends_with(".import") or file.ends_with(".uid") or file.ends_with(".md") or file.ends_with(".cjs") or file.begins_with("."):continue
  var name=dir.path_join(file)
  if pack.add_file(name,name)!=OK:
   push_error(name)
   quit(2)
 for child in DirAccess.get_directories_at(dir):
  if not child.begins_with("."):collect(dir.path_join(child))
func _init():
 var dest=OS.get_cmdline_user_args()[0]
 if pack.pck_start(dest)!=OK:quit(1);return
 collect("res://")
 if pack.add_file("res://.godot/global_script_class_cache.cfg",ProjectSettings.globalize_path("res://../source/empty-classes.cfg"))!=OK:quit(2);return
 quit(pack.flush())
