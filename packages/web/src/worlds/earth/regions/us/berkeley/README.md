# UC Berkeley

The campus is part of Earth. [real.js](../../../districts/real.js) starts the district, places campus pets and connects building names to map anchors and entrances. [district.js](../../../districts/district.js) loads [places.json](../../../districts/places.json) and the [campus survey](../../../districts/campus.json), then builds the scene.

## Where to make a change

| Task | Start here |
| --- | --- |
| Move an entrance or map pin | [campusMap.js](campusMap.js) defines entry points and anchors. Check the [atlas](../../../districts/atlas.js) and the walk into the building together. |
| Change a facade | [campusFronts.js](campusFronts.js) selects building details. Follow its imports for individual buildings. [campusEdgeHalls.js](campusEdgeHalls.js) covers edge halls and the Greek Theatre. |
| Adjust an interior | Check [campusGalleryPlans.js](campusGalleryPlans.js), [campusFloorMask.js](campusFloorMask.js) and [campusVisitFit.js](campusVisitFit.js) alongside the building module, such as [satherLobby.js](../../../districts/satherLobby.js). |
| Change student routes or activities | [students.js](../../../districts/students.js) connects [campusRoster.js](campusRoster.js), [campusSpirit.js](campusSpirit.js) and [campusCyclist.js](campusCyclist.js). |
| Change animals or planting | Start with [campusPets.js](campusPets.js), [campusWildlife.js](campusWildlife.js) or [campusTrees.js](campusTrees.js). |

## Example walkthrough

For Wheeler Hall, search for `wheelerPortal` in [campusMap.js](campusMap.js) and [campusFronts.js](campusFronts.js). Follow `wheelerPair` into [wheelerSouth.js](../../../districts/wheelerSouth.js). Some older landmarks still live alongside the district runtime. Extend the existing module so the building has one definition.

Keep Berkeley coordinates, routes and landmark details here. For a reusable arch, import `surface` from [masonry.js](../../../../../buildings/architecture/masonry.js). For the footprint test used across universities, see [campusGrounds.js](../../../districts/campusGrounds.js).
