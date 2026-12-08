export default function getName(file: string) {
  if (file === ":memory:") {
    return "memory";
  } else {
    const nameSplit = file.split("/");
    const name = nameSplit[nameSplit.length - 1];
    if (!name.includes(".")) {
      return name;
    }
    const nameWithoutExtension = name.split(".").slice(0, -1).join(".");
    return nameWithoutExtension;
  }
}
