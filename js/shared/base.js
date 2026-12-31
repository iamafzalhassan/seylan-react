if (!document.querySelector("base")) document.head.append(Object.assign(document.createElement("base"), { href: document.currentScript.src.split("js/shared/")[0] }));
