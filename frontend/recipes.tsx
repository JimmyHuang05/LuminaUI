import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { Textarea } from "./components/ui/textarea";
import { Card } from "./components/ui/card";

function recipe(component: React.ReactElement) {
  const html = renderToStaticMarkup(component);
  return {
    slot: html.match(/data-slot="([^"]+)"/)![1],
    classes: html.match(/class="([^"]+)"/)![1].split(" "),
  };
}

export const recipes = {
  primary: recipe(<Button />),
  icon: recipe(<Button variant="ghost" size="icon" />),
  secondary: recipe(<Button variant="outline" />),
  input: recipe(<Input />),
  textarea: recipe(<Textarea />),
  card: recipe(<Card />),
};
